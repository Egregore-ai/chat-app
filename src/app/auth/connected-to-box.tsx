import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform } from 'react-native';

import { Button, FocusAwareStatusBar, Input, Text, View, Image } from '@/components/ui';
import { storeConnectionData } from '@/lib/auth/secure-storage';

const ConnectedToBoxScreen = () => {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [urlError, setUrlError] = useState('');
  const [secretKeyError, setSecretKeyError] = useState('');

  const validateInputs = (): boolean => {
    let isValid = true;

    // Validate URL
    if (!url) {
      setUrlError('URL is required');
      isValid = false;
    } else if (!isValidUrl(url)) {
      setUrlError('Please enter a valid URL');
      isValid = false;
    } else {
      setUrlError('');
    }

    // Validate Secret Key
    if (!secretKey) {
      setSecretKeyError('Secret key is required');
      isValid = false;
    } else if (secretKey.length < 10) {
      setSecretKeyError('Secret key should be at least 10 characters');
      isValid = false;
    } else {
      setSecretKeyError('');
    }

    return isValid;
  };

  const isValidUrl = (urlString: string): boolean => {
    try {
      const url = new URL(urlString);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (error) {
      return false;
    }
  };

  const handleConnect = async () => {
    if (!validateInputs()) {
      return;
    }

    setIsLoading(true);

    try {
      // Store the connection data securely
      await storeConnectionData(url, secretKey);

      // Navigate to the login screen after successful connection
      router.replace('/auth/login' as any);
    } catch (error: any) {
      console.error('Error storing connection data:', error);
      Alert.alert('Error', 'Failed to store connection data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScanQR = () => {
    // Navigate to QR scanning screen
    router.push('/auth/qr-scanner' as any);
  };

  return (
     <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={10}
      >
      <View className="flex-1 justify-center p-4">
        <View className="mx-auto mt-16 size-40 overflow-hidden rounded-full">
          <Image
            source={require('../../../assets/bg.jpg')}
            className="size-full"
          />
        </View>
        <FocusAwareStatusBar />
        
        <View className="w-full max-w-md mx-auto">
          <Text className="text-3xl font-bold text-center mb-2">Connected to Box</Text>
          <Text className="text-gray-600 text-center mb-8">
            Enter your box connection details or scan QR code
          </Text>

          <View className="space-y-4">
            <Input
              value={url}
              onChangeText={(text) => {
                setUrl(text);
                if (urlError) setUrlError('');
              }}
              label="Box URL"
              placeholder="Enter your box URL (e.g., http://localhost:8080/)"
              error={urlError}
            />

            <Input
              value={secretKey}
              onChangeText={(text) => {
                setSecretKey(text);
                if (secretKeyError) setSecretKeyError('');
              }}
              label="Secret Key"
              placeholder="Enter your secret key"
              secureTextEntry={true}
              error={secretKeyError}
            />

            <Button
              label={isLoading ? "Connecting..." : "Connect to Box"}
              onPress={handleConnect}
              disabled={isLoading}
              className="py-4 mt-4"
            />

            <View className="mt-6">
              <Text className="text-center text-gray-60 mb-4">Or scan QR code instead</Text>
              <Button
                label="Scan QR Code"
                onPress={handleScanQR}
                variant="outline"
                className="py-4"
              />
            </View>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ConnectedToBoxScreen;