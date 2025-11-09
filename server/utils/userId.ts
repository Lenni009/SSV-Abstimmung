/**
 * Hashes the given email with SHA-256 and returns the base64 representation of the hash
 * @param email email address to generate the ID from
 * @returns the ID as a base64 string, including potential padding "="
 */
export const generateUserId = (email: string) => new Bun.CryptoHasher('sha256').update(email).digest('base64');
