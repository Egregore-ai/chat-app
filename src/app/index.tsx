import { Redirect } from 'expo-router';

import { hasStoredPassword, useAuth, useIsFirstTime } from '@/lib';
import { hasConnectionData } from '@/lib/auth/secure-storage';

export default function Index() {
  const status = useAuth.use.status();
  const [isFirstTime] = useIsFirstTime();

  // If it's the first time, redirect to onboarding
  if (isFirstTime) {
    return <Redirect href="/onboarding" />;
  }

  // If user is signed out and has already set up password, redirect to login
  // If user is signed out but has not set up password, they should go through onboarding again
  if (status === 'signOut') {
    const hasPassword = hasStoredPassword();
    if (hasPassword) {
      return <Redirect href="/auth/login" />;
    } else {
      return <Redirect href="/onboarding" />;
    }
  }

   // If authenticated, check if connection data exists before allowing access to main app
   if (status === 'signIn') {
     const hasConnection = hasConnectionData();
     if (!hasConnection) {
       // If no connection data, redirect to connected to box screen
       return <Redirect href="/auth/connected-to-box" />;
     }
     // If connection data exists, allow access to main app
     return <Redirect href="/chat" />;
   }
 
   // Fallback redirect
   return <Redirect href="/auth/login" />;
 }
