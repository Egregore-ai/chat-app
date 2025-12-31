import { useState, useCallback, useEffect } from 'react';
import type { Chat, ChatMessage, ChatModel } from '@/types/chat';
import { useChatStorageType } from '../hooks';
import { storage, getItem, setItem } from '../storage';
import { rkllamaAPI } from './rkllama-api';

type UseChatReturn = {
  currentChat: Chat | null;
  chats: Chat[];
  messages: ChatMessage[];
  selectedModel: ChatModel;
  isLoading: boolean;
  sendMessage: (content: string) => void;
  createNewChat: () => void;
  selectChat: (chatId: string) => void;
  deleteChat: (chatId: string) => void;
  updateChatTitle: (chatId: string, title: string) => void;
  selectModel: (modelId: string) => void;
  clearCurrentChat: () => void;
};

const CHAT_STORAGE_KEY = 'chats';

export function useChat(): UseChatReturn {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<ChatModel | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { chatStorageType } = useChatStorageType();

  // Load chats from storage when component mounts and storage type changes
  useEffect(() => {
    if (chatStorageType === 'local') {
      const storedChats = getItem<Chat[]>(CHAT_STORAGE_KEY) || [];
      // Convert date strings back to Date objects
      const chatsWithDates = storedChats.map(chat => ({
        ...chat,
        createdAt: new Date(chat.createdAt),
        updatedAt: new Date(chat.updatedAt),
        messages: chat.messages.map(message => ({
          ...message,
          timestamp: new Date(message.timestamp)
        }))
      }));
      setChats(chatsWithDates);
    } else {
      // For IPFS or Fula, initialize with empty array
      setChats([]);
    }
  }, [chatStorageType]);

  // Fetch models from API and set the current model
  useEffect(() => {
    const initializeModels = async () => {
      try {
        const models = await rkllamaAPI.getModels();
        if (models.length > 0) {
          // Try to get the currently loaded model from the API
          try {
            const currentModelName = await rkllamaAPI.getCurrentModel();
            const currentModel = models.find(model => model.id === currentModelName);
            
            if (currentModel) {
              setSelectedModel(currentModel);
            } else {
              setSelectedModel(models[0]);
            }
          } catch (error) {
            // If we can't get the current model, use the first available model
            setSelectedModel(models[0]);
          }
        }
      } catch (error) {
        console.error('Error initializing models:', error);
        // Fallback to a default model if API fails
        setSelectedModel({
          id: 'default',
          name: 'Default Model',
          description: 'Default model when API is unavailable',
        });
      }
    };

    initializeModels();
  }, []);

  const currentChat = chats.find((chat) => chat.id === currentChatId) || null;
  const messages = currentChat?.messages || [];

  // Save chats to local storage when chats change (only for local storage type)
 useEffect(() => {
    if (chatStorageType === 'local') {
      // Convert Date objects to strings for proper JSON serialization
      const serializableChats = chats.map(chat => ({
        ...chat,
        createdAt: chat.createdAt.toISOString(),
        updatedAt: chat.updatedAt.toISOString(),
        messages: chat.messages.map(message => ({
          ...message,
          timestamp: message.timestamp.toISOString()
        }))
      }));
      setItem(CHAT_STORAGE_KEY, serializableChats);
    }
  }, [chats, chatStorageType]);

  const createNewChat = useCallback(() => {
    if (!selectedModel) {
      console.error('No model selected for new chat');
      return;
    }
    
    const newChat: Chat = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      modelId: selectedModel.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setChats((prev) => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
  }, [selectedModel]);

  const selectChat = useCallback((chatId: string) => {
    setCurrentChatId(chatId);
    const chat = chats.find((c) => c.id === chatId);
    if (chat) {
      // Update the selected model based on the chat's modelId
      // For now, we'll just update the selected model ID to match the chat
      // In the future, we might want to fetch the specific model details
      if (chat.modelId !== selectedModel?.id) {
        // Find the model in the available models or keep the current one
        // For now, we'll just update the selected model ID to match the chat
        setSelectedModel(prev => prev ? { ...prev, id: chat.modelId } : {
          id: chat.modelId,
          name: 'Unknown Model',
          description: 'Model details not available',
        });
      }
    }
  }, [chats, selectedModel]);

  const deleteChat = useCallback((chatId: string) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    if (currentChatId === chatId) {
      setCurrentChatId(null);
    }
  }, [currentChatId]);

  const updateChatTitle = useCallback((chatId: string, title: string) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, title, updatedAt: new Date() }
          : chat
      )
    );
  }, []);

  const selectModel = useCallback(async (modelId: string) => {
    try {
      // Load the selected model in the backend
      await rkllamaAPI.loadModel(modelId);
      
      // Get the updated model information
      const models = await rkllamaAPI.getModels();
      const model = models.find(m => m.id === modelId);
      
      if (model) {
        setSelectedModel(model);
        
        if (currentChatId) {
          setChats((prev) =>
            prev.map((chat) =>
              chat.id === currentChatId
                ? { ...chat, modelId: model.id, updatedAt: new Date() }
                : chat
            )
          );
        }
      }
    } catch (error) {
      console.error('Error selecting model:', error);
      // Handle error appropriately - maybe show an error message to the user
    }
  }, [currentChatId]);

  const sendMessage = useCallback(
    (content: string) => {
      if (!content.trim()) return;

      setIsLoading(true);

      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        content: content.trim(),
        role: 'user',
        timestamp: new Date(),
      };

      // Update chats with user message
      setChats((prev) => {
        let chatId = currentChatId;
        
        // If no current chat, create a new one
        if (!chatId) {
          const newChat: Chat = {
            id: Date.now().toString(),
            title: 'New Chat',
            messages: [],
            modelId: selectedModel?.id || 'default',
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          chatId = newChat.id;
          setCurrentChatId(chatId);
          
          return [newChat, ...prev].map((chat) => {
            if (chat.id === chatId) {
              const updatedMessages = [...chat.messages, userMessage];
              const updatedTitle = content.trim().slice(0, 50) || 'New Chat';

              return {
                ...chat,
                messages: updatedMessages,
                title: updatedTitle,
                updatedAt: new Date(),
              };
            }
            return chat;
          });
        }

        return prev.map((chat) => {
          if (chat.id === chatId) {
            const updatedMessages = [...chat.messages, userMessage];
            // Update title if it's still "New Chat"
            let updatedTitle = chat.title;
            if (chat.title === 'New Chat' && updatedMessages.length === 1) {
              updatedTitle = content.trim().slice(0, 50) || 'New Chat';
            }

            return {
              ...chat,
              messages: updatedMessages,
              title: updatedTitle,
              updatedAt: new Date(),
            };
          }
          return chat;
        });
      });

      // Call the RKLLama API to generate a response
      const generateResponse = async () => {
        try {
          // Get the current chat to access the full message history
          const currentChatMessages = currentChat?.messages || [];
          
          // Format the messages for the API call, including the full conversation history
          // RKLLama expects either a string or an array of message objects
          const messagesForAPI = [
            ...currentChatMessages.map(msg => ({
              role: msg.role,
              content: msg.content,
            })),
            {
              role: 'user' as const,
              content: content.trim(),
            }
          ];

          const response = await rkllamaAPI.generate({
            messages: messagesForAPI,
            stream: false,
          });

          // Extract the assistant's response from the API response
          const assistantContent = response.choices[0]?.content || "I couldn't generate a response.";

          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            content: assistantContent,
            role: 'assistant',
            timestamp: new Date(),
          };

          setChats((prev) => {
            const chatId = currentChatId || prev[0]?.id;
            if (!chatId) return prev;

            return prev.map((chat) =>
              chat.id === chatId
                ? {
                    ...chat,
                    messages: [...chat.messages, assistantMessage],
                    updatedAt: new Date(),
                  }
                : chat
            );
          });
        } catch (error) {
          console.error('Error generating response:', error);
          
          // Add an error message to the chat
          const errorMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            content: 'Error: Failed to generate response. Please try again.',
            role: 'assistant',
            timestamp: new Date(),
          };

          setChats((prev) => {
            const chatId = currentChatId || prev[0]?.id;
            if (!chatId) return prev;

            return prev.map((chat) =>
              chat.id === chatId
                ? {
                    ...chat,
                    messages: [...chat.messages, errorMessage],
                    updatedAt: new Date(),
                  }
                : chat
            );
          });
        } finally {
          setIsLoading(false);
        }
      };

      generateResponse();
    },
    [currentChatId, selectedModel?.id, currentChat?.messages]
  );

  const clearCurrentChat = useCallback(() => {
    setCurrentChatId(null);
  }, []);

  return {
    currentChat,
    chats,
    messages,
    selectedModel: selectedModel || {
      id: 'default',
      name: 'Default Model',
      description: 'Default model when API is unavailable',
    },
    isLoading,
    sendMessage,
    createNewChat,
    selectChat,
    deleteChat,
    updateChatTitle,
    selectModel,
    clearCurrentChat,
  };
}

