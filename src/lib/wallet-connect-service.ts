import { Platform } from 'react-native';

let walletConnectService: any;

// Initialize the correct service based on the platform
if (Platform.OS === 'web') {
  // For web, import the web version
  const webService = require('./wallet-connect-service.web'); // You'll need to create this
  walletConnectService = webService.walletConnectService;
} else {
  // For native, import the native version
  const nativeService = require('./wallet-connect-service.native'); // Refers to the new file above
  walletConnectService = nativeService.walletConnectService;
}

// Optionally, export an init function that calls the platform-specific init
export const initializeWalletConnect = async () => {
  if (walletConnectService && typeof walletConnectService.init === 'function') {
    await walletConnectService.init();
  } else {
    console.warn('Platform-specific WalletConnect service or init function not found.');
  }
};

export { walletConnectService };