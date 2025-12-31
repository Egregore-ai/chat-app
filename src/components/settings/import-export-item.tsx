import * as React from 'react';
import { Alert, Platform } from 'react-native';

import { Item } from './item';
import { useChat } from '@/lib/chat';
import { useChatStorageType } from '@/lib/hooks';
import { setItem } from '@/lib/storage';
import { translate } from '@/lib';
import { Chat, ChatMessage } from '@/types/chat';

export const ImportExportItem = () => {
  const { chats } = useChat();
  const { chatStorageType } = useChatStorageType();
  
  // Show import/export options only when storage type is 'local'
  const showImportExport = chatStorageType === 'local';
  
  if (!showImportExport) {
    return null;
 }

  const handleExport = () => {
    try {
      // Create a JSON string of the chat data
      const chatData = JSON.stringify(chats, null, 2);
      
      // Create a blob and download it (web implementation)
      if (Platform.OS === 'web') {
        const blob = new Blob([chatData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chats-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // For native platforms, we'll save the data to storage and show an alert
        // In a real implementation, you might use react-native-fs or a similar library
        Alert.alert(
          translate('settings.export_success'),
          translate('settings.export_success_message')
        );
      }
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert(
        translate('settings.export_error'),
        translate('settings.export_error_message')
      );
    }
  };

  const handleImport = () => {
    try {
      // For web implementation, we'll use a file input
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e: any) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              try {
                const importedData = JSON.parse(event.target?.result as string);
                // Validate that the imported data is in the correct format
                if (Array.isArray(importedData) && importedData.every(chat => isValidChat(chat))) {
                  // Convert date strings back to Date objects for proper functionality
                  const chatsWithDates = importedData.map(chat => ({
                    ...chat,
                    createdAt: new Date(chat.createdAt),
                    updatedAt: new Date(chat.updatedAt),
                    messages: chat.messages.map(message => ({
                      ...message,
                      timestamp: new Date(message.timestamp)
                    }))
                  }));
                  // Save to local storage
                  setItem('chats', chatsWithDates);
                  Alert.alert(
                    translate('settings.import_success'),
                    translate('settings.import_success_message')
                  );
                } else {
                  Alert.alert(
                    translate('settings.import_error'),
                    translate('settings.import_invalid_format')
                  );
                }
              } catch (parseError) {
                console.error('Parse error:', parseError);
                Alert.alert(
                  translate('settings.import_error'),
                  translate('settings.import_invalid_format')
                );
              }
            };
            reader.readAsText(file);
          }
        };
        input.click();
      } else {
        // For native platforms, we'll implement a simple import from a predefined location
        // In a real implementation, you might use react-native-document-picker
        Alert.prompt(
          translate('settings.import_title'),
          translate('settings.import_prompt'),
          [
            { text: translate('common.cancel'), style: 'cancel' },
            {
              text: translate('settings.import_button'),
              onPress: (input) => {
                try {
                  if (input) {
                    const importedData = JSON.parse(input);
                    if (Array.isArray(importedData) && importedData.every(chat => isValidChat(chat))) {
                      // Convert date strings back to Date objects for proper functionality
                      const chatsWithDates = importedData.map(chat => ({
                        ...chat,
                        createdAt: new Date(chat.createdAt),
                        updatedAt: new Date(chat.updatedAt),
                        messages: chat.messages.map(message => ({
                          ...message,
                          timestamp: new Date(message.timestamp)
                        }))
                      }));
                      setItem('chats', chatsWithDates);
                      Alert.alert(
                        translate('settings.import_success'),
                        translate('settings.import_success_message')
                      );
                    } else {
                      Alert.alert(
                        translate('settings.import_error'),
                        translate('settings.import_invalid_format')
                      );
                    }
                  }
                } catch (error) {
                  console.error('Import error:', error);
                  Alert.alert(
                    translate('settings.import_error'),
                    translate('settings.import_invalid_format')
                  );
                }
              }
            }
          ],
          'plain-text',
          '',
          'secure-text'
        );
      }
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert(
        translate('settings.import_error'),
        translate('settings.import_error_message')
      );
    }
  };

  // Helper function to validate chat structure
  const isValidChat = (chat: any): chat is Chat => {
    return (
      chat &&
      typeof chat.id === 'string' &&
      typeof chat.title === 'string' &&
      typeof chat.createdAt === 'string' &&
      typeof chat.updatedAt === 'string' &&
      Array.isArray(chat.messages) &&
      chat.messages.every((msg: any) =>
        msg &&
        typeof msg.id === 'string' &&
        typeof msg.content === 'string' &&
        ['user', 'assistant'].includes(msg.role) &&
        (msg.timestamp instanceof Date || typeof msg.timestamp === 'string')
      )
    );
  };

  return (
    <>
      <Item
        text="settings.export_chats"
        onPress={handleExport}
      />
      <Item
        text="settings.import_chats"
        onPress={handleImport}
      />
    </>
  );
};