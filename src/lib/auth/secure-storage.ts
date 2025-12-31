import { setItem, getItem, removeItem } from '@/lib/storage';

export const CONNECTION_DATA_KEY = 'connection_data';

/**
 * Store connection data (URL and secret key) in secure storage
 */
export const storeConnectionData = async (url: string, secretKey: string): Promise<void> => {
  // Store the connection data securely using MMKV
 await setItem(CONNECTION_DATA_KEY, {
    url,
    secretKey,
  });
};

/**
 * Retrieve connection data from secure storage
 */
export const getConnectionData = async (): Promise<{ url: string; secretKey: string } | null> => {
  try {
    const data = await getItem<{ url: string; secretKey: string }>(CONNECTION_DATA_KEY);
    return data;
  } catch (error) {
    console.error('Error retrieving connection data:', error);
    return null;
  }
};

/**
 * Remove stored connection data
 */
export const removeConnectionData = async (): Promise<void> => {
  await removeItem(CONNECTION_DATA_KEY);
};

/**
 * Check if connection data exists
 */
export const hasConnectionData = (): boolean => {
  const data = getItem<{ url: string; secretKey: string }>(CONNECTION_DATA_KEY);
  return !!data;
};