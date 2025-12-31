import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import {
  Button,
  FocusAwareStatusBar,
  Image,
  SafeAreaView,
  Text,
  View,
} from '@/components/ui';
import { hasStoredPassword } from '@/lib/password-utils';
import { walletConnectService } from '@/lib/wallet-connect-service';
import { getItem } from '@/lib/storage';

export default function WalletConnectScreen() {
  const router = useRouter();
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Check for existing connection on mount
    const existingData = walletConnectService.getConnectionData();
    if (existingData) {
      // If already connected, check password and navigate accordingly
      const hasPassword = hasStoredPassword();
      if (hasPassword) {
        router.replace('/auth/login' as any);
      } else {
        router.replace('/auth/password-setup' as any);
      }
    }
  }, []);

  const handleConnectMetaMask = async () => {
    setIsConnecting(true);
    try {
      // Connect using WalletConnect (which supports MetaMask)
      const data = await walletConnectService.connect();

      // After successful connection, navigate to password page
      // Check if password exists, if yes go to login, if no go to setup
      const hasPassword = hasStoredPassword();
      if (hasPassword) {
        router.replace('/auth/login' as any);
      } else {
        router.replace('/auth/password-setup' as any);
      }
    } catch (error) {
      console.error('Connection error:', error);
      Alert.alert(
        'Connection Failed',
        error instanceof Error
          ? error.message
          : 'Failed to connect with MetaMask. Please try again.'
      );
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <View className="flex h-full items-center justify-center">
      <FocusAwareStatusBar />
      <View className="mx-auto mt-16 size-40 overflow-hidden rounded-full">
        <Image
          source={require('../../../assets/bg.jpg')}
          className="size-full"
          resizeMode="cover"
        />
      </View>
      <View className="justify-end px-4">
        <Text className="my-4 text-center text-7xl font-bold">
          Wallet Connect
        </Text>
        <Text className="mb-4 text-center text-2xl text-gray-600">
          Connect your MetaMask wallet to interact with the Egregore app
        </Text>

        <SafeAreaView className="mt-6">
          <Button
            label={isConnecting ? 'Connecting...' : 'Connect with MetaMask'}
            onPress={handleConnectMetaMask}
            disabled={isConnecting}
            loading={isConnecting}
          />
        </SafeAreaView>
      </View>
    </View>
  );
}
