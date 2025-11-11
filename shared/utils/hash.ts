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

  const hashAsHexString = uint8ViewOfHash.toHex();
  return hashAsHexString;
}

export async function hashStringToBase64(inputString: string) {
  const uint8ViewOfHash = await hashString(inputString);

  const hashAsBase64String = uint8ViewOfHash.toBase64();
  return hashAsBase64String;
}
