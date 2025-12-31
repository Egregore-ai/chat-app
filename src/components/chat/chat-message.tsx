import React from 'react';
import { View, Text } from '@/components/ui';
import type { ChatMessage } from '@/types/chat';

type ChatMessageProps = {
  message: ChatMessage;
};

export function ChatMessageComponent({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View
      className={`flex-row mb-4 px-4 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      <View
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-primary-600 dark:bg-primary-700 rounded-tr-sm'
            : 'bg-neutral-200 dark:bg-neutral-800 rounded-tl-sm'
        }`}
      >
        <Text
          className={`text-base ${
            isUser
              ? 'text-white'
              : 'text-black dark:text-white'
          }`}
        >
          {message.content}
        </Text>
        <Text
          className={`text-xs mt-1 ${
            isUser
              ? 'text-primary-200'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </View>
  );
}

