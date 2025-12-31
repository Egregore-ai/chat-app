import { Alert } from 'react-native';
import { WalletKit, SessionStruct, PairingTypes } from '@reown/walletkit';
import { getSdkError } from '@walletconnect/utils';

// Import the client environment variables
import { Env } from '@env';
import { setItem, getItem, removeItem } from '@/lib/storage';

const WALLETCONNECT_PROJECT_ID = Env.WALLETCONNECT_PROJECT_ID || 'YOUR_WALLETCONNECT_PROJECT_ID';

// Define metadata for your application
const APP_METADATA = {
  name: 'Egregore App',
  description: 'Connect your wallet to Egregore.',
  url: 'https://yourapp.com',
  icons: ['https://yourapp.com/app-icon.png'],
  redirect: {
    universal: 'yourapp://',
    android: 'yourapp://',
  },
};

// Specify the required namespaces for the session
const REQUIRED_NAMESPACES = {
  eip155: {
    methods: [
      'eth_sendTransaction',
      'eth_signTransaction',
      'eth_sign',
      'personal_sign',
      'eth_signTypedData',
      'wallet_switchEthereumChain',
      'wallet_addEthereumChain',
    ],
    events: ['accountsChanged', 'chainChanged'],
    chains: ['eip155:1'], // Ethereum mainnet
  },
};

export interface WalletConnectionData {
  address: string;
  chainId: number;
}

export class WalletConnectService {
  private session: SessionStruct | null = null;
  private pairing: PairingTypes.Struct | null = null;
  private isInitialized: boolean = false;
  private isConnected: boolean = false;

  constructor() {
    // Initialize on construction
    this.init();
  }

  public async init(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      await WalletKit.init({
        projectId: WALLETCONNECT_PROJECT_ID,
        metadata: APP_METADATA,
        relayUrl: 'wss://relay.walletconnect.com',
      });
      this.isInitialized = true;
      console.log('WalletConnect SDK initialized successfully.');

      // Check for existing active sessions
      const activeSessions = WalletKit.getActiveSessions();
      if (activeSessions && Object.keys(activeSessions).length > 0) {
        const sessionValues = Object.values(activeSessions);
        const firstSession = sessionValues[0];
        if (firstSession?.namespaces?.['eip155']) {
          this.session = firstSession;
          this.isConnected = true;
          console.log('Resumed existing session:', firstSession.topic);
        }
      }
    } catch (error) {
      console.error('Failed to initialize WalletConnect SDK:', error);
      throw new Error(
        `Initialization failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  public async connect(): Promise<WalletConnectionData> {
    if (!this.isInitialized) {
      await this.init();
    }

    // Check for existing active session first
    if (this.session && this.isConnected) {
      const connectionData = this.getConnectionDataFromSession(this.session);
      if (connectionData) {
        return connectionData;
      }
    }

    // Check for active sessions
    const activeSessions = WalletKit.getActiveSessions();
    if (activeSessions && Object.keys(activeSessions).length > 0) {
      const sessionValues = Object.values(activeSessions);
      const firstSession = sessionValues[0];
      if (firstSession?.namespaces?.['eip155']) {
        this.session = firstSession;
        this.isConnected = true;
        const connectionData = this.getConnectionDataFromSession(firstSession);
        if (connectionData) {
          await this.saveConnectionData(connectionData);
          return connectionData;
        }
      }
    }

    try {
      // Check for existing pairings
      const pairings = WalletKit.getPairings();
      const activePairing = pairings.find((p: PairingTypes.Struct) => p.active);

      if (activePairing) {
        console.log('Found existing active pairing:', activePairing.topic);
        this.pairing = activePairing;
      }

      // Create a new pairing
      const { uri, approval } = await WalletKit.pair({
        requiredNamespaces: REQUIRED_NAMESPACES,
      });

      console.log('Pairing URI generated:', uri);

      // Show the URI to the user
      Alert.alert(
        'Scan QR Code or Open Wallet',
        `Scan the QR code or open your wallet app to connect.\n\nURI: ${uri}`,
        [{ text: 'OK' }]
      );

      // Wait for the session proposal approval from the wallet
      const session = await approval();
      console.log('Session approved by wallet:', session.topic);

      this.session = session;
      this.isConnected = true;
      this.pairing =
        WalletKit.getPairings().find((p) => p.topic === session.pairingTopic) || null;

      const connectionData = this.getConnectionDataFromSession(session);
      if (!connectionData) {
        throw new Error('No accounts returned in the session.');
      }

      await this.saveConnectionData(connectionData);
      return connectionData;
    } catch (error) {
      console.error('Error connecting to wallet:', error);
      this.isConnected = false;
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (!this.session) {
      console.warn('No active session to disconnect.');
      this.isConnected = false;
      await this.clearConnectionData();
      return;
    }

    try {
      console.log('Disconnecting session:', this.session.topic);
      await WalletKit.disconnectSession({
        topic: this.session.topic,
        reason: getSdkError('USER_DISCONNECTED'),
      });

      if (this.pairing) {
        console.log('Deleting pairing:', this.pairing.topic);
        await WalletKit.deletePairing({ topic: this.pairing.topic });
      }

      this.session = null;
      this.pairing = null;
      this.isConnected = false;
      await this.clearConnectionData();
      console.log('Wallet disconnected successfully.');
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
      throw new Error(
        `Disconnection failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  public getProvider() {
    // Return null as WalletKit doesn't expose a provider object like the old SDK
    // The session object contains all the necessary information
    return this.session;
  }

  public isConnectedToWallet(): boolean {
    return this.isConnected && this.session !== null;
  }

  private getConnectionDataFromSession(
    session: SessionStruct
  ): WalletConnectionData | null {
    const ethNamespace = session.namespaces?.['eip155'];
    if (!ethNamespace) {
      return null;
    }

    const accounts = ethNamespace.accounts || [];
    const chains = ethNamespace.chains || [];

    if (accounts.length === 0 || chains.length === 0) {
      return null;
    }

    // Extract address from account format: 'eip155:chainId:address'
    const firstAccount = accounts[0];
    const address = firstAccount.split(':')[2];

    // Extract chainId from chain format: 'eip155:chainId'
    const firstChain = chains[0];
    const chainId = parseInt(firstChain.split(':')[1], 10);

    if (!address || isNaN(chainId)) {
      return null;
    }

    return { address, chainId };
  }

  private async saveConnectionData(data: WalletConnectionData): Promise<void> {
    await setItem('wallet_connection_data', data);
  }

  private async clearConnectionData(): Promise<void> {
    await removeItem('wallet_connection_data');
  }

  public getConnectionData(): WalletConnectionData | null {
    // First try to get from active session
    if (this.session) {
      const sessionData = this.getConnectionDataFromSession(this.session);
      if (sessionData) {
        // Save to storage if not already saved
        this.saveConnectionData(sessionData).catch(console.error);
        return sessionData;
      }
    }

    // Fall back to stored data
    const storedData = getItem<WalletConnectionData>('wallet_connection_data');
    return storedData;
  }
}

export const walletConnectService = new WalletConnectService();
