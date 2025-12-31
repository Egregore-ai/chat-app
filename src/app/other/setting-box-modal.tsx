import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';

import { Button, FocusAwareStatusBar, Input, Text, View } from '@/components/ui';
import { getConnectionData } from '@/lib/auth/secure-storage';

const ConnectedToBoxSettingsScreen = () => {
  const router = useRouter();
  const [url, setUrl] = useState('');

  useEffect(() => {
    // Load existing connection data if available
    const loadConnectionData = async () => {
      const data = await getConnectionData();
      if (data) {
        setUrl(data.url);
      }
    };
    loadConnectionData();
  }, []);


  return (
    <View className="flex-1">
      <FocusAwareStatusBar />
    
      
      <View className="flex-1 p-4">
        <View className="w-full max-w-md mx-auto mt-16">
          <Text className="text-gray-600 mb-8 text-xl font-bold">
             BOX INFORMATION
          </Text>

          <View className="space-y-4">
            <View className="rounded-xl border-[0.5px] border-neutral-300 bg-neutral-10 px-4 py-3 font-inter text-base font-medium leading-5 dark:border-neutral-700 dark:bg-neutral-800">
              <Text className="text-grey-100 mb-1 text-lg dark:text-neutral-100">Box URL</Text>
              <Text className="text-black dark:text-white">{url}</Text>
            </View>

         
            <Button
              label="Back to Settings"
              onPress={() => router.back()}
              variant="outline"
              className="py-6 mt-4 text-lg"
            />

          </View>
        </View>
      </View>
    </View>
  );
};

export default ConnectedToBoxSettingsScreen;