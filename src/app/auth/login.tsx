import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView } from 'react-native';

import { Button, FocusAwareStatusBar, Input, Text, View ,Image} from '@/components/ui';
import { signIn, useAuth } from '@/lib/auth';
import { checkPassword } from '@/lib/password-utils';
import { getItem } from '@/lib/storage';

const Login = () => {
  const router = useRouter();
  const { status } = useAuth();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Redirect to chat if already signed in
  React.useEffect(() => {
    if (status === 'signIn') {
      router.replace('/chat' as any);
    }
  }, [status, router]);

  const handlePasswordLogin = async () => {
    if (!password) {
      setPasswordError('Please enter your password');
      return;
    }

    setIsLoading(true);
    setPasswordError(''); // Clear any previous error

    try {
      // Verify the entered password with the stored hashed password
      const isValid = await checkPassword(password);

      if (isValid) {
        // Password is correct, sign in
        signIn();
        
        // Check if connection data exists
        const connectionData = await getItem('connection_data');
        if (connectionData) {
          // If connection data exists, navigate to main app
          router.replace('/chat' as any);
        } else {
          // If no connection data, navigate to connected to box screen
          router.replace('/auth/connected-to-box' as any);
        }
      } else {
        // Password is incorrect
        setPasswordError('Incorrect password. Please try again.');
      }
    } catch (error: any) {
      console.error('Error verifying password:', error);
      setPasswordError('Failed to verify password. Please try again.');
    } finally {
      setIsLoading(false);
    }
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
          <Text className="text-3xl font-bold text-center mb-2">Enter Password</Text>
          <Text className="text-gray-600 text-center mb-8">
            Enter your password to access your account
          </Text>

          <View className="space-y-4">
            <Input
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError(''); // Clear error when user starts typing
              }}
              label="Password"
              placeholder="Enter your password"
              secureTextEntry={true}
              error={passwordError}
            />

            <Button
              label={isLoading ? "Logging In..." : "Sign In"}
              onPress={handlePasswordLogin}
              disabled={isLoading}
              className="py-4 mt-4"
            />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default Login;
