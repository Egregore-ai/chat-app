import { useMMKVString } from 'react-native-mmkv';
import { useCallback } from 'react';

import { storage, CHAT_STORAGE_TYPE } from '../storage';

export type ChatStorageType = 'local' | 'ipfs' | 'fula';

export const useChatStorageType = () => {
  const [chatStorageType, setChatStorageType] = useMMKVString(CHAT_STORAGE_TYPE, storage);

  const setStorageType = useCallback((type: ChatStorageType) => {
    setChatStorageType(type);
  }, [setChatStorageType]);

  const getStorageType = useCallback((): ChatStorageType => {
    const value = chatStorageType || 'local';
    return value as ChatStorageType;
  }, [chatStorageType]);

  return {
    chatStorageType: getStorageType(),
    setChatStorageType: setStorageType,
  };
};