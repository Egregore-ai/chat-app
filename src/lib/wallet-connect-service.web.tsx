// Web stub for WalletConnect service
import { MMKV } from 'react-native-mmkv';

// Import the client environment variables
import { Env } from '@env';

export const storage = new MMKV();

export const WALLETCONNECT_PROJECT_ID = Env.WALLETCONNECT_PROJECT_ID || 'YOUR_WALLETCONNECT_PROJECT_ID'; // Replace with your actual project ID

export interface WalletConnectionData {
  address: string;
  chainId: number;
}

export class WalletConnectService {
  private isConnected: boolean = false;

  constructor() {
    console.log('WalletConnect not available in web environment');
  }

  public async connect(): Promise<WalletConnectionData> {
    // For web environment, return mock wallet connection
    console.log('WalletConnect not available in web environment, returning mock data');
    return {
      address: '0x1234567890123456789012345678901234567890', // Mock address
      chainId: 1,
    };
  }

  public async disconnect() {
    this.isConnected = false;
    storage.delete('wallet_connection_data');
    console.log('WalletConnect disconnected (web stub)');
  }

  public getProvider() {
    return null;
  }

  public isConnectedToWallet(): boolean {
    return this.isConnected;
  }

  public getConnectionData(): WalletConnectionData | null {
    const dataStr = storage.getString('wallet_connection_data');
    if (!dataStr) return null;
    
    try {
      return JSON.parse(dataStr);
    } catch (e) {
      console.error('Error parsing saved connection data:', e);
      return null;
    }
  }
}

export const walletConnectService = new WalletConnectService();