import React, { useEffect, useState } from 'react';
import { Pressable, View, Select } from '@/components/ui';
import { Menu, Plus } from '@/components/ui/icons';
import { useColorScheme } from 'nativewind';
import type { ChatModel } from '@/types/chat';
import { rkllamaAPI } from '@/lib/chat/rkllama-api';

type ChatHeaderProps = {
  selectedModel: ChatModel;
  onSelectModel: (modelId: string) => void;
  onNewChat: () => void;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
};

export function ChatHeader({
  selectedModel,
  onSelectModel,
  onNewChat,
  onToggleHistory,
  isHistoryOpen,
}: ChatHeaderProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const iconColor = isDark ? '#FFFFFF' : '#000000';
  const activeIconColor = '#39B596';

  const [models, setModels] = useState<ChatModel[]>([]);
  
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const fetchedModels = await rkllamaAPI.getModels();
        
        // Try to get the currently loaded model from the API to highlight it
        try {
          const currentModelName = await rkllamaAPI.getCurrentModel();
          
          // Update the model names to indicate which one is currently loaded
          const updatedModels = fetchedModels.map(model =>
            model.id === currentModelName
              ? { ...model, name: `${model.name} (Current)` }
              : model
          );
          
          setModels(updatedModels);
        } catch (currentModelErr) {
          // If we can't get the current model, just use the fetched models as is
          console.error('Error getting current model:', currentModelErr);
          setModels(fetchedModels);
        }
      } catch (error) {
        console.error('Error fetching models:', error);
        // Fallback to a default model
        setModels([{
          id: 'default',
          name: 'Default Model',
          description: 'Default model when API is unavailable',
        }]);
      }
    };
    
    fetchModels();
  }, []);

  // Update the model options to include the current model in the select options
  const modelOptions = models.map((model) => ({
    label: model.name,
    value: model.id,
  }));

  return (
    <View className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 py-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3 flex-1">
          <Pressable
            onPress={onToggleHistory}
            className="h-[44px] w-[44px] items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700"
          >
            <Menu
              color={isHistoryOpen ? activeIconColor : iconColor}
              size={22}
            />
          </Pressable>

          <View className="flex-1 -mb-4">
            <Select
              value={selectedModel.id}
              options={modelOptions}
              onSelect={(value) => onSelectModel(value as string)}
              placeholder="Select model"
            />
          </View>
        </View>

        <Pressable
          onPress={onNewChat}
          className="ml-3 h-[44px] w-[44px] items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700"
        >
          <Plus color={iconColor} size={22} />
        </Pressable>
      </View>
    </View>
  );
}

