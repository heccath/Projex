import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { API_KEY } from '@repo/constants';

/**
 * Encrypt an API key using AES-256-GCM.
 * Returns base64(iv[16] + authTag[16] + ciphertext).
 */
export function encryptApiKey(plainKey: string, encryptionKey: string): string {
  const key = Buffer.from(encryptionKey, 'hex');
  const iv = randomBytes(API_KEY.IV_LENGTH);

  const cipher = createCipheriv(API_KEY.ENCRYPTION_ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainKey, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}

/**
 * Decrypt an API key encrypted with AES-256-GCM.
 */
export function decryptApiKey(encryptedValue: string, encryptionKey: string): string {
  const key = Buffer.from(encryptionKey, 'hex');
  const data = Buffer.from(encryptedValue, 'base64');

  const iv = data.subarray(0, API_KEY.IV_LENGTH);
  const authTag = data.subarray(API_KEY.IV_LENGTH, API_KEY.IV_LENGTH + API_KEY.AUTH_TAG_LENGTH);
  const ciphertext = data.subarray(API_KEY.IV_LENGTH + API_KEY.AUTH_TAG_LENGTH);

  const decipher = createDecipheriv(API_KEY.ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

/**
 * Compute a masked hint from a plain API key.
 * e.g. "sk-or-v1-abc123xyz" → "sk-...3xyz"
 */
export function computeKeyHint(plainKey: string): string {
  const prefix = plainKey.slice(0, API_KEY.HINT_PREFIX_LENGTH);
  const suffix = plainKey.slice(-API_KEY.HINT_SUFFIX_LENGTH);
  return `${prefix}...${suffix}`;
}
