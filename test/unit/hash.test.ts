import { describe, it, expect } from 'vitest';
import { hashStringToBase64, hashStringToHex } from '../../shared/utils/hash'; // NoSonar shut up

describe('resultsHash', () => {
  it('should calculate the hash correctly in hex', async () => {
    const stringToHash = 'hello world';
    const calculatedHash = await hashStringToHex(stringToHash);

    // hash created with `new Bun.CryptoHasher("sha256").update("hello world").digest("hex");`
    const expectedHash = 'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9';
    expect(calculatedHash).toBe(expectedHash);
  });

  it('should should calculate the hash for an empty string in hex', async () => {
    const stringToHash = '';
    const calculatedHash = await hashStringToHex(stringToHash);

    // hash created with `new Bun.CryptoHasher("sha256").update("").digest("hex");`
    const expectedHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    expect(calculatedHash).toBe(expectedHash);
  });

  it('should calculate the hash correctly in base64', async () => {
    const stringToHash = 'hello world';
    const calculatedHash = await hashStringToBase64(stringToHash);

    // hash created with `new Bun.CryptoHasher("sha256").update("hello world").digest("base64");`
    const expectedHash = 'uU0nuZNNPgilLlLX2n2r+sSE7+N6U4DukIj3rOLvzek=';
    expect(calculatedHash).toBe(expectedHash);
  });

  it('should should calculate the hash for an empty string in base64', async () => {
    const stringToHash = '';
    const calculatedHash = await hashStringToBase64(stringToHash);

    // hash created with `new Bun.CryptoHasher("sha256").update("").digest("base64");`
    const expectedHash = '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=';
    expect(calculatedHash).toBe(expectedHash);
  });
});
