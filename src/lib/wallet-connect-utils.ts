import { Alert } from 'react-native';
import { WalletKit, PairingTypes, SessionStruct } from '@reown/walletkit';
import { getSdkError } from '@walletconnect/utils';
import { Env } from '@env';

// --- Configuration ---
const PROJECT_ID = Env.WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';

// Define metadata for your application
export const APP_METADATA = {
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
export const REQUIRED_NAMESPACES = {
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
    chains: ['eip155:1'],
  },
};

// --- Internal State ---
let _session: SessionStruct | null = null;
let _pairing: PairingTypes.Struct | null = null;

/**
 * Initializes the WalletKit instance.
 * This should typically be called once when your application starts up.
 */
export const init = async (): Promise<void> => {
  try {
    await WalletKit.init({
      projectId: PROJECT_ID,
      metadata: APP_METADATA,
      relayUrl: 'wss://relay.walletconnect.com',
    });
    console.log('WalletConnect SDK initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize WalletConnect SDK:', error);
    throw new Error(
      `Initialization failed: ${error instanceof Error ? error.message : String(error)}`
    );
  }
};

/**
 * Handles the wallet connection process.
 * @returns An object containing the connected account address and chain ID.
 */
export const connect = async (): Promise<{ accounts: string[]; chainId: number }> => {
  if (!WalletKit) {
    throw new Error('WalletConnect SDK not initialized. Call init() first.');
  }

  console.log('Starting WalletConnect pairing process...');

  // Check for existing pairings to potentially reuse
  const pairings = WalletKit.getPairings();
  let pairing = pairings.find((p: PairingTypes.Struct) => p.active);

  if (pairing) {
    console.log('Found existing active pairing:', pairing.topic);
    _pairing = pairing;
  } else {
    console.log('No active pairing found. Creating new pairing...');
    try {
      // Create a new pairing by generating a URI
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
      _session = session;
      _pairing =
        WalletKit.getPairings().find((p) => p.topic === session.pairingTopic) || null;

      // Extract accounts and chainId from the approved session for Ethereum
      const ethAccounts = session.namespaces['eip155']?.accounts.map((acc) =>
        acc.split(':')[2]
      );
      const ethChainIds = session.namespaces['eip155']?.chains.map((chain) =>
        parseInt(chain.split(':')[1], 10)
      );

      if (!ethAccounts || ethAccounts.length === 0) {
        throw new Error('No accounts returned in the session.');
      }
      if (!ethChainIds || ethChainIds.length === 0) {
        throw new Error('No chains returned in the session.');
      }

      return { accounts: ethAccounts, chainId: ethChainIds[0] };
    } catch (error) {
      console.error('Error during pairing/approval:', error);
      throw error;
    }
  }

  // Check for active sessions if pairing exists but no session
  if (_pairing && !_session) {
    console.log('Found pairing but no tracked session, attempting to connect using pairing...');
    const activeSessions = WalletKit.getActiveSessions();
    console.log('Active Sessions:', activeSessions);
    if (activeSessions && Object.keys(activeSessions).length > 0) {
      const sessionValues = Object.values(activeSessions);
      const foundSession = sessionValues[0];
      if (foundSession?.namespaces?.['eip155']) {
        _session = foundSession;
        const ethAccounts = foundSession.namespaces['eip155'].accounts.map((acc) =>
          acc.split(':')[2]
        );
        const ethChainIds = foundSession.namespaces['eip155'].chains.map((chain) =>
          parseInt(chain.split(':')[1], 10)
        );
        console.log('Resumed existing session:', foundSession.topic);
        return { accounts: ethAccounts, chainId: ethChainIds[0] };
      }
    }
  }

  // The primary connection logic resides in the pair() -> approval() sequence.
  console.log('Initiating new pairing flow as no active session is available.');
  const { uri, approval } = await WalletKit.pair({ requiredNamespaces: REQUIRED_NAMESPACES });
  console.log('Pairing URI generated (fallback):', uri);
  Alert.alert(
    'Re-Connect: Scan or Open Wallet',
    `Your previous session may have expired. Please scan the QR code or open your wallet app again.\n\nURI: ${uri}`,
    [{ text: 'OK' }]
  );
  const session = await approval();
  console.log('New session approved (fallback):', session.topic);
  _session = session;
  _pairing = WalletKit.getPairings().find((p) => p.topic === session.pairingTopic) || null;

  const ethAccounts = session.namespaces['eip155']?.accounts.map((acc) => acc.split(':')[2]);
  const ethChainIds = session.namespaces['eip155']?.chains.map((chain) =>
    parseInt(chain.split(':')[1], 10)
  );

  if (!ethAccounts || ethAccounts.length === 0) {
    throw new Error('No accounts returned in the new session.');
  }
  if (!ethChainIds || ethChainIds.length === 0) {
    throw new Error('No chains returned in the new session.');
  }

  return { accounts: ethAccounts, chainId: ethChainIds[0] };
};

/**
 * Disconnects the current session and optionally deletes the pairing.
 */
export const disconnect = async (): Promise<void> => {
  if (!_session) {
    console.warn('No active session to disconnect.');
    return;
  }

  try {
    console.log('Disconnecting session:', _session.topic);
    await WalletKit.disconnectSession({
      topic: _session.topic,
      reason: getSdkError('USER_DISCONNECTED'),
    });

    if (_pairing) {
      console.log('Deleting pairing:', _pairing.topic);
      await WalletKit.deletePairing({ topic: _pairing.topic });
    }

    _session = null;
    _pairing = null;
    console.log('Wallet disconnected successfully.');
  } catch (error) {
    console.error('Error disconnecting wallet:', error);
    throw new Error(
      `Disconnection failed: ${error instanceof Error ? error.message : String(error)}`
    );
  }
};

// Export the service object
export const walletConnectService = {
  init,
  connect,
  disconnect,
};



