import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { View, Pressable } from '@/components/ui';
import { Send } from '@/components/ui/icons';
import { useColorScheme } from 'nativewind';

type ChatInputProps = {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function ChatInput({
  onSendMessage,
  disabled = false,
  placeholder = 'Type your message...',
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isDisabled = disabled || !message.trim();

  const handleSubmit = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  return (
    <View className="px-4 py-4 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800">
      <View className="flex-row items-end gap-3">
        <View
          className="flex-1 flex-row items-center bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-300 dark:border-neutral-700 px-4 py-3 min-h-[52px] max-h-[120px]"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 10,
            elevation: 10,
          }}
        >
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder={placeholder}
            placeholderTextColor={isDark ? '#9CA3AF' : '#9CA3AF'}
            multiline
            textAlignVertical="center"
            editable={!disabled}
            className="flex-1 text-base text-black dark:text-white font-inter leading-5"
            style={{
              paddingTop: 0,
              paddingBottom: 0,
              maxHeight: 96,
            }}
          />
          
          {/* Send button inside the input */}
          {message.trim() ? (
            <Pressable
              onPress={handleSubmit}
              disabled={isDisabled}
              className={`ml-2 h-8 w-8 rounded-full items-center justify-center ${
                isDisabled
                  ? 'bg-neutral-300 dark:bg-neutral-700'
                  : 'bg-primary-600 dark:bg-primary-700 active:bg-primary-700 dark:active:bg-primary-800'
              }`}
              style={
                !isDisabled
                  ? {
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 4,
                      elevation: 4,
                    }
                  : undefined
              }
            >
              <Send
                color={isDisabled ? (isDark ? '#6B7280' : '#9CA3AF') : '#FFFFFF'}
                width={16}
                height={16}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

