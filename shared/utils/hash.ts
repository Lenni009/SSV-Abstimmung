// https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API/Non-cryptographic_uses_of_subtle_crypto#hashing_a_file
async function hashString(inputString: string) {
  // string -> uint8array: https://stackoverflow.com/questions/6965107/converting-between-strings-and-arraybuffers
  const encoder = new TextEncoder(); // always utf-8
  const byteArray = encoder.encode(inputString);

  // Use the subtle crypto API to perform a SHA256 Sum of the file's
  // Array Buffer. The resulting hash is stored in an array buffer
  const hashAsArrayBuffer = await crypto.subtle.digest('SHA-256', byteArray);

  // To display it as a string we will get the hexadecimal value of
  // each byte of the array buffer. This gets us an array where each byte
  // of the array buffer becomes one item in the array
  const uint8ViewOfHash = new Uint8Array(hashAsArrayBuffer);

  return uint8ViewOfHash;
}

export async function hashStringToHex(inputString: string) {
  const uint8ViewOfHash = await hashString(inputString);

  const hashAsHexString = toHex(uint8ViewOfHash);
  return hashAsHexString;
}

export async function hashStringToBase64(inputString: string) {
  const uint8ViewOfHash = await hashString(inputString);

  const hashAsBase64String = toBase64(uint8ViewOfHash);
  return hashAsBase64String;
}

/**
 * Convert a Uint8Array to a hex string
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toHex
 * @param bytes Uint8Array to convert to hex
 * @returns hex string made from the Uint8Array
 */
function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Convert a Uint8Array to a Base64 string
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64
 * @param bytes Uint8Array to convert to base64
 * @returns base64 string made from the Uint8Array
 */
function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.length;
  for (let i = 0; i < len; i++) {
    binary += String.fromCodePoint(bytes[i] ?? 0);
  }

  return btoa(binary);
}
