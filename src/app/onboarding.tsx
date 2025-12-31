import { useRouter } from 'expo-router';
import React from 'react';

import {
  Button,
  FocusAwareStatusBar,
  Image,
  SafeAreaView,
  Text,
  View,
} from '@/components/ui';
import { useIsFirstTime } from '@/lib/hooks';
import { storage } from '@/lib/storage';
import { CHAT_STORAGE_TYPE } from '@/lib/storage';
import { LOCAL } from '@/lib/i18n';

export default function Onboarding() {
  const [_, setIsFirstTime] = useIsFirstTime();
  const router = useRouter();

  return (
    <View className="flex h-full items-center  justify-center">
      <FocusAwareStatusBar />
      <View className="mx-auto mt-16 size-40 overflow-hidden rounded-full">
        <Image
          source={require('../../assets/bg.jpg')}
          className="size-full"
          resizeMode="cover"
        />
      </View>
      <View className="justify-end px-4">
        <Text className="my-4 text-center text-7xl font-bold">Egregore</Text>
        <Text className="mb-4 text-center text-2xl text-gray-600">
          AI that runs on your terms — not someone else's server.
        </Text>

        <Text className="my-3 pt-8 text-left text-2xl">
          🔐 Privacy by Default
        </Text>
        <Text className="my-3 text-left text-2xl">
          🧠 Decentralized & Local AI
        </Text>
        <Text className="my-3 text-left text-2xl">🌐 Full Data Ownership</Text>
      </View>
      <SafeAreaView className="mt-6">
        <Button
          label="Get Started"
          onPress={() => {
            // Set default language to English in storage
            storage.set(LOCAL, 'en');
            // Set default chat storage type to local
            storage.set(CHAT_STORAGE_TYPE, 'local');
            setIsFirstTime(false);
            router.replace('/auth/wallet-connect');
          }}
        />
      </SafeAreaView>
    </View>
  );
}
