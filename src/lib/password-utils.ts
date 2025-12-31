import { setItem, getItem, removeItem } from '@/lib/storage';

export const PASSWORD_STORAGE_KEY = 'hashed_password';

// Function to create SHA-256 hash - using crypto-browserify for web compatibility
const createSHA256Hash = async (input: string): Promise<string> => {
  // Use expo-crypto for native platforms, and a web-compatible solution for web
  if (typeof window !== 'undefined') {
    // For web, use the browser's built-in crypto API
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } else {
    // For native platforms, use expo-crypto
    const Crypto = await import('expo-crypto');
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      input
    );
  }
};

/**
 * Hash a password using SHA-256
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = Math.random().toString(36).substring(7); // Generate random salt
  const combined = password + salt;
  const hash = await createSHA256Hash(combined);

  // Store salt with hash for verification
  return `${hash}:${salt}`;
};

/**
 * Verify a password against a stored hash
 */
export const verifyPassword = async (inputPassword: string, storedHashWithSalt: string): Promise<boolean> => {
  const [storedHash, salt] = storedHashWithSalt.split(':');
  if (!storedHash || !salt) return false;

  const inputCombined = inputPassword + salt;
  const inputHash = await createSHA256Hash(inputCombined);

  return inputHash === storedHash;
};

/**
 * Store hashed password in secure storage
 */
export const storePassword = async (password: string): Promise<void> => {
  const hashedPassword = await hashPassword(password);
  await setItem(PASSWORD_STORAGE_KEY, hashedPassword);
};

/**
 * Verify password with stored hash
 */
export const checkPassword = async (inputPassword: string): Promise<boolean> => {
  const storedHashWithSalt = await getItem<string>(PASSWORD_STORAGE_KEY);
  if (!storedHashWithSalt) return false;
  
  return verifyPassword(inputPassword, storedHashWithSalt);
};

/**
 * Remove stored password
 */
export const removeStoredPassword = async (): Promise<void> => {
  await removeItem(PASSWORD_STORAGE_KEY);
};

/**
 * Check if a password is stored
 */
export const hasStoredPassword = (): boolean => {
  const storedHashWithSalt = getItem<string>(PASSWORD_STORAGE_KEY);
  return !!storedHashWithSalt;
};