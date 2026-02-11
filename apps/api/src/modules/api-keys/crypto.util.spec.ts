import { describe, expect, it } from 'vitest';
import { computeKeyHint, decryptApiKey, encryptApiKey } from './crypto.util';

const TEST_KEY = 'a'.repeat(64); // 32 bytes as hex

describe('crypto.util', () => {
  describe('encryptApiKey / decryptApiKey', () => {
    it('should encrypt and decrypt roundtrip correctly', () => {
      const plainKey = 'sk-or-v1-abc123xyz';
      const encrypted = encryptApiKey(plainKey, TEST_KEY);
      const decrypted = decryptApiKey(encrypted, TEST_KEY);

      expect(decrypted).toBe(plainKey);
    });

    it('should produce different ciphertext for same input (random IV)', () => {
      const plainKey = 'sk-or-v1-abc123xyz';
      const encrypted1 = encryptApiKey(plainKey, TEST_KEY);
      const encrypted2 = encryptApiKey(plainKey, TEST_KEY);

      expect(encrypted1).not.toBe(encrypted2);

      // But both decrypt to the same value
      expect(decryptApiKey(encrypted1, TEST_KEY)).toBe(plainKey);
      expect(decryptApiKey(encrypted2, TEST_KEY)).toBe(plainKey);
    });

    it('should throw on tampered ciphertext', () => {
      const plainKey = 'sk-or-v1-abc123xyz';
      const encrypted = encryptApiKey(plainKey, TEST_KEY);

      // Tamper with one character in the base64 string
      const tampered = encrypted.slice(0, -2) + 'XX';

      expect(() => decryptApiKey(tampered, TEST_KEY)).toThrow();
    });

    it('should throw with wrong encryption key', () => {
      const plainKey = 'sk-or-v1-abc123xyz';
      const encrypted = encryptApiKey(plainKey, TEST_KEY);

      const wrongKey = 'b'.repeat(64);
      expect(() => decryptApiKey(encrypted, wrongKey)).toThrow();
    });
  });

  describe('computeKeyHint', () => {
    it('should return prefix...suffix format', () => {
      expect(computeKeyHint('sk-or-v1-abc123xyz')).toBe('sk-...3xyz');
    });

    it('should handle short keys', () => {
      expect(computeKeyHint('abcdefg')).toBe('abc...defg');
    });
  });
});
