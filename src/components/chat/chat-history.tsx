import React, { useState, useMemo } from 'react';
import { TextInput } from 'react-native';
import { ScrollView, Pressable, View, Text } from '@/components/ui';
import { Search, Edit, Check, X, Trash2 } from '@/components/ui/icons';
import { useColorScheme } from 'nativewind';
import type { Chat } from '@/types/chat';

type ChatHistoryProps = {
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onUpdateChatTitle: (chatId: string, title: string) => void;
};

export function ChatHistory({
  chats,
  currentChatId,
  onSelectChat,
  onDeleteChat,
  onUpdateChatTitle,
}: ChatHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleStartEdit = (chat: Chat) => {
    setEditingChatId(chat.id);
    setEditTitle(chat.title);
  };

  const handleSaveEdit = (chatId: string) => {
    if (editTitle.trim()) {
      onUpdateChatTitle(chatId, editTitle.trim());
    }
    setEditingChatId(null);
    setEditTitle('');
  };

  const handleCancelEdit = () => {
    setEditingChatId(null);
    setEditTitle('');
  };

  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) {
      return chats;
    }

    const query = searchQuery.toLowerCase().trim();
    return chats.filter((chat) => {
      const titleMatch = chat.title.toLowerCase().includes(query);
      const messageMatch = chat.messages.some((msg) =>
        msg.content.toLowerCase().includes(query)
      );
      return titleMatch || messageMatch;
    });
  }, [chats, searchQuery]);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return 'Today';
    }
    if (days === 1) {
      return 'Yesterday';
    }
    if (days < 7) {
      return `${days} days ago`;
    }
    return date.toLocaleDateString();
  };

  return (
    <View className="flex-1 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800">
      <View className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <View className="flex-row items-center mb-3">
          <Text className="text-lg font-semibold text-black dark:text-white">
            Chat History
          </Text>
        </View>

        <View className="flex-row items-center bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-2">
          <Search color={isDark ? '#9CA3AF' : '#6B7280'} size={18} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search chats..."
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            className="flex-1 ml-2 text-sm text-black dark:text-white font-inter"
            style={{
              paddingTop: 0,
              paddingBottom: 0,
            }}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} className="ml-2">
              <Text className="text-primary-600 dark:text-primary-400 text-sm font-medium">
                Clear
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView className="flex-1">
        {chats.length === 0 ? (
          <View className="px-4 py-8 items-center">
            <Text className="text-neutral-500 dark:text-neutral-400 text-center">
              No chat history yet.{'\n'}Start a new conversation!
            </Text>
          </View>
        ) : filteredChats.length === 0 ? (
          <View className="px-4 py-8 items-center">
            <Text className="text-neutral-500 dark:text-neutral-400 text-center">
              No chats found matching "{searchQuery}"
            </Text>
          </View>
        ) : (
          <View className="py-2">
            {filteredChats.map((chat) => {
              const isActive = chat.id === currentChatId;
              const isEditing = editingChatId === chat.id;
              const firstMessage = chat.messages.find((m) => m.role === 'user');

              return (
                <View
                  key={chat.id}
                  className={`mx-2 mb-2 px-4 py-3 rounded-xl border ${
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                      : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-700'
                  }`}
                >
                  {isEditing ? (
                    <View className="flex-row items-center gap-2">
                      <TextInput
                        value={editTitle}
                        onChangeText={setEditTitle}
                        className="flex-1 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-lg px-3 py-2 text-sm text-black dark:text-white font-inter"
                        style={{
                          paddingTop: 0,
                          paddingBottom: 0,
                        }}
                        autoFocus
                        onSubmitEditing={() => handleSaveEdit(chat.id)}
                      />
                      <Pressable
                        onPress={() => handleSaveEdit(chat.id)}
                        className="p-2 bg-primary-600 dark:bg-primary-700 rounded-lg"
                      >
                        <Check color="#FFFFFF" size={18} />
                      </Pressable>
                      <Pressable
                        onPress={handleCancelEdit}
                        className="p-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg"
                      >
                        <X color={isDark ? '#FFFFFF' : '#000000'} size={18} />
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() => onSelectChat(chat.id)}
                      className="active:opacity-70"
                    >
                      <View className="flex-row items-start justify-between">
                        <View className="flex-1 mr-3">
                          <Text
                            className={`text-base font-semibold mb-2 ${
                              isActive
                                ? 'text-primary-700 dark:text-primary-300'
                                : 'text-black dark:text-white'
                            }`}
                            numberOfLines={1}
                          >
                            {chat.title}
                          </Text>
                          {firstMessage && (
                            <Text
                              className="text-sm text-neutral-600 dark:text-neutral-400 mb-2"
                              numberOfLines={2}
                            >
                              {firstMessage.content}
                            </Text>
                          )}
                          <View className="flex-row items-center">
                            <Text className="text-xs text-neutral-400 dark:text-neutral-500">
                              {formatDate(chat.updatedAt)}
                            </Text>
                            {chat.messages.length > 0 && (
                              <Text className="text-xs text-neutral-400 dark:text-neutral-500 ml-3">
                                {chat.messages.length} messages
                              </Text>
                            )}
                          </View>
                        </View>

                        <View className="flex-row items-center gap-2">
                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation();
                              handleStartEdit(chat);
                            }}
                            className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-lg active:opacity-70"
                          >
                            <Edit
                              color={isDark ? '#9CA3AF' : '#6B7280'}
                              size={16}
                            />
                          </Pressable>
                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation();
                              onDeleteChat(chat.id);
                            }}
                            className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg active:opacity-70"
                          >
                            <X color="#EF4444" size={16} />
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
