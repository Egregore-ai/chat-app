import { Stack } from 'expo-router';
import { Redirect, usePathname } from 'expo-router';

export default function AuthLayout() {
  const pathname = usePathname();
  
  // Hide header for specific auth screens
  const hideHeaderScreens = [
    '/auth/connected-to-box',
    '/auth/qr-scanner',
  ];
  
  const hideHeader = hideHeaderScreens.includes(pathname);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="password-setup" />
      <Stack.Screen name="wallet-connect" />
      <Stack.Screen name="connected-to-box" />
      <Stack.Screen name="qr-scanner" />
    </Stack>
  );
}