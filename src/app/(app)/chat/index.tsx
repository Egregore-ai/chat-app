import React from 'react';

import { FocusAwareStatusBar } from '@/components/ui';
import { ChatInterface } from '@/components/chat';
import { useChat } from '@/lib/chat';

export default function Home() {
  const {
    messages,
    chats,
    currentChat,
    selectedModel,
    isLoading,
    sendMessage,
    createNewChat,
    selectChat,
    deleteChat,
    updateChatTitle,
    selectModel,
  } = useChat();

  return (
    <>
      <FocusAwareStatusBar />
      <ChatInterface
        messages={messages}
        chats={chats}
        currentChatId={currentChat?.id || null}
        selectedModel={selectedModel}
        isLoading={isLoading}
        onSendMessage={sendMessage}
        onSelectModel={selectModel}
        onNewChat={createNewChat}
        onSelectChat={selectChat}
        onDeleteChat={deleteChat}
        onUpdateChatTitle={updateChatTitle}
      />
    </>
  );
}
