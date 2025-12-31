import * as React from 'react';
import { View, Text, Image } from '@/components/ui';
import { FocusAwareStatusBar, SafeAreaView, ScrollView } from '@/components/ui';
import { MotiView } from 'moti';

export default function Voice() {
  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 bg-background">
        <SafeAreaView className="flex-1 justify-center p-4">
          <View className="mx-auto mt-16 size-40 overflow-hidden rounded-full">
            <Image
              source={require('../../../../assets/bg.jpg')}
              className="size-full"
            />
          </View>
          <MotiView
            from={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'timing', duration: 800 }}
            className="items-center mt-6"
          >
            <View className="mb-6 h-32 w-32 rounded-full bg-primary/20 items-center justify-center">
              <View className="h-24 w-24 rounded-full bg-primary/40 items-center justify-center">
                <View className="h-16 w-16 rounded-full bg-primary/60 items-center justify-center">
                  <View className="h-10 w-10 rounded-full bg-primary" />
                </View>
              </View>
            </View>
          </MotiView>
          <View className="items-center">
            <Text className="text-3xl font-bold text-foreground mt-4">Coming Soon</Text>
            <Text className="mt-2 text-center text-foreground/70">
              This feature is under development
            </Text>
          </View>
        </SafeAreaView>
      </ScrollView>
    </>
  );
}