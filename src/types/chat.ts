export type ChatModel = {
  id: string;
  name: string;
  description?: string;
};

export type ChatMessage = {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
};

export type Chat = {
  id: string;
  title: string;
  messages: ChatMessage[];
  modelId: string;
  createdAt: Date;
  updatedAt: Date;
};

// CHAT_MODELS is now fetched from the RKLLama API instead of being static

