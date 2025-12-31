/**
 * Creates a JSON payload containing URL and SECRET_KEY, suitable for QR encoding.
 * Pure function: no side effects, deterministic.
 */
export const createAuthQRData = (url: string, secretKey: string): string => {
  const payload: { url: string; secret_key: string } = {
    url,
    secret_key: secretKey,
  };
 return JSON.stringify(payload); // compact JSON
};

/**
 * End-to-end functional pipeline:
 *   1. Build JSON payload
 * Returns the raw JSON string.
 */
export const qrPipeline = (url: string, secretKey: string): string => {
  return createAuthQRData(url, secretKey);
};