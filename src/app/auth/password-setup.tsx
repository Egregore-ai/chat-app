import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView } from 'react-native';

import { Button, FocusAwareStatusBar, Input, Text, View , Image} from '@/components/ui';
import { storePassword } from '@/lib/password-utils';
const PasswordSetupScreen = () => {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string>('');
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>('');
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [touchedConfirmPassword, setTouchedConfirmPassword] = useState(false);

  const validatePassword = (): boolean => {
    let isValid = true;

    // Validate password
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
      isValid = false;
    } else {
      setPasswordError('');
    }

    // Validate confirm password - only show error if password is valid
    if (!confirmPassword) {
      if (password && password.length >= 6) {
        setConfirmPasswordError('Please confirm your password');
        isValid = false;
      } else {
        setConfirmPasswordError('');
      }
    } else if (password && password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match. Please enter the same password in both fields.');
      isValid = false;
    } else {
      setConfirmPasswordError('');
    }

    return isValid;
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setTouchedPassword(true);

    // Clear password error when user starts typing
    if (passwordError) {
      setPasswordError('');
    }

    // Validate password length in real-time
    if (text.length > 0 && text.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
    } else if (text.length >= 6) {
      setPasswordError('');
    }

    // Validate confirm password match in real-time
    if (touchedConfirmPassword && confirmPassword) {
      if (text === confirmPassword) {
        setConfirmPasswordError('');
      } else if (confirmPassword.length > 0) {
        setConfirmPasswordError('Passwords do not match. Please enter the same password in both fields.');
      }
    }
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    setTouchedConfirmPassword(true);

    // Clear confirm password error when user starts typing
    if (confirmPasswordError) {
      setConfirmPasswordError('');
    }

    // Validate match in real-time only if password is already entered and valid
    if (password && password.length >= 6) {
      if (text === password) {
        setConfirmPasswordError('');
      } else if (text.length > 0) {
        setConfirmPasswordError('Passwords do not match. Please enter the same password in both fields.');
      }
    }
  };

  const handlePasswordSetup = async () => {
    if (!validatePassword()) {
      return;
    }

    setIsLoading(true);

    try {
      // Hash and store the password
      await storePassword(password);

      // Navigate to the "Connected to Box" screen after successful password setup
      router.replace('/auth/connected-to-box' as any);
    } catch (error: any) {
      console.error('Error storing password:', error);
      Alert.alert('Error', 'Failed to set up password. Please try again.');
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
          <Text className="text-3xl font-bold text-center mb-2">Set Up Password</Text>
          <Text className="text-gray-600 text-center mb-8">
            Create a password to protect your account
          </Text>

          <View className="space-y-4">
            <Input
              value={password}
              onChangeText={handlePasswordChange}
              label="Password"
              placeholder="Enter your password (minimum 6 characters)"
              secureTextEntry={true}
              error={passwordError}
            />

            <Input
              value={confirmPassword}
              onChangeText={handleConfirmPasswordChange}
              label="Confirm Password"
              placeholder="Confirm your password"
              secureTextEntry={true}
              error={confirmPasswordError}
            />

            <Button
              label={isLoading ? "Setting Up..." : "Continue"}
              onPress={handlePasswordSetup}
              disabled={isLoading}
              className="py-4 mt-4"
            />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default PasswordSetupScreen;