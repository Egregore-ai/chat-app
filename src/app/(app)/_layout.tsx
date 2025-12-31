import { Redirect, SplashScreen, Tabs } from 'expo-router';
import React, { useCallback, useEffect } from 'react';

import {
  Chat as ChatIcon,
  Settings as SettingsIcon,
  Voice as VoiceIcon,
} from '@/components/ui/icons';
import { useAuth, useIsFirstTime } from '@/lib';
import { hasStoredPassword } from '@/lib/password-utils';

export default function TabLayout() {
  const status = useAuth.use.status();
  const [isFirstTime] = useIsFirstTime();
  const hideSplash = useCallback(async () => {
    await SplashScreen.hideAsync();
  }, []);
  useEffect(() => {
    if (status !== 'idle') {
      setTimeout(() => {
        hideSplash();
      }, 1000);
    }
  }, [hideSplash, status]);

  // If it's the first time, show onboarding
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

  return (
    <Tabs>
      <Tabs.Screen
        name="chat/index"
        options={{
          title: 'Chat',
          headerShown: false,
          tabBarIcon: ({ color }) => <ChatIcon color={color} />,
          tabBarButtonTestID: 'chat-tab',
        }}
      />

      <Tabs.Screen
        name="voice/voice"
        options={{
          title: 'Voice',
          headerShown: false,
          tabBarIcon: ({ color }) => <VoiceIcon color={color} />,
          tabBarButtonTestID: 'voice-tab',
        }}
      />
      <Tabs.Screen
        name="setting/settings"
        options={{
          title: 'Settings',
          headerShown: false,
          tabBarIcon: ({ color }) => <SettingsIcon color={color} />,
          tabBarButtonTestID: 'settings-tab',
        }}
      />
    </Tabs>
  );
}
