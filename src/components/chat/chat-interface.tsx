import React, { useRef, useEffect } from 'react';
import { ScrollView, View, Text, ActivityIndicator, Pressable } from '@/components/ui';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { ChatHeader } from './chat-header';
import { ChatHistory } from './chat-history';
import { ChatMessageComponent } from './chat-message';
import { ChatInput } from './chat-input';
import type { ChatMessage, ChatModel, Chat } from '@/types/chat';

type ChatInterfaceProps = {
  messages: ChatMessage[];
  chats: Chat[];
  currentChatId: string | null;
  selectedModel: ChatModel;
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  onSelectModel: (modelId: string) => void;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onUpdateChatTitle: (chatId: string, title: string) => void;
};

export function ChatInterface({
  messages,
  chats,
  currentChatId,
  selectedModel,
  isLoading,
  onSendMessage,
  onSelectModel,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onUpdateChatTitle,
}: ChatInterfaceProps) {
  const scrollViewRef = useRef<ScrollView>(null);
  const [isHistoryOpen, setIsHistoryOpen] = React.useState(false);

  useEffect(() => {
    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  return (
    <View className="flex-1 bg-white dark:bg-neutral-900">
      <ChatHeader
        selectedModel={selectedModel}
        onSelectModel={onSelectModel}
        onNewChat={onNewChat}
        onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)}
        isHistoryOpen={isHistoryOpen}
      />

      <View className="flex-1">
        <ScrollView
          ref={scrollViewRef}
          className="flex-1"
          contentContainerStyle={{ paddingVertical: 16 }}
        >
          {messages.length === 0 ? (
            <View className="flex-1 items-center justify-center px-4 py-16">
              <Text className="text-neutral-500 dark:text-neutral-400 text-center text-lg mb-2">
                Start a conversation
              </Text>
              <Text className="text-neutral-400 dark:text-neutral-500 text-center text-sm">
                Type a message below to begin chatting
              </Text>
            </View>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessageComponent key={message.id} message={message} />
              ))}
              {isLoading && (
                <View className="px-4 mb-4">
                  <View className="bg-neutral-200 dark:bg-neutral-800 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%]">
                    <ActivityIndicator size="small" color="#666" />
                  </View>
                </View>
              )}
            </>
          )}
        </ScrollView>

        <ChatInput
          onSendMessage={onSendMessage}
          disabled={isLoading}
        />
      </View>

      {isHistoryOpen && (
        <>
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            className="absolute inset-0 bg-black/50 z-40"
          >
            <Pressable
              className="flex-1"
              onPress={() => setIsHistoryOpen(false)}
            />
          </Animated.View>

          <Animated.View
            entering={FadeIn.duration(200).delay(50)}
            exiting={FadeOut.duration(200)}
            className="absolute left-0 top-0 bottom-0 w-[320px] bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 z-50 shadow-lg"
          >
            <ChatHistory
              chats={chats}
              currentChatId={currentChatId}
              onSelectChat={(chatId) => {
                onSelectChat(chatId);
                setIsHistoryOpen(false);
              }}
              onDeleteChat={onDeleteChat}
              onUpdateChatTitle={onUpdateChatTitle}
              onClose={() => setIsHistoryOpen(false)}
            />
          </Animated.View>
        </>
      )}
    </View>
  );
}

