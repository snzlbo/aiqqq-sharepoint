import { SITE_URL, ENCRYPTION_KEY } from 'astro:env/client';

// Convert a base64 string to a Uint8Array
function base64ToUint8Array(base64String: string) {
  const binaryString = window.atob(base64String); 
  const len = binaryString.length;
  const bytes = new Uint8Array(len);

  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i); 
  }
  return bytes;
}

// Decrypt JSON data using AES-GCM encryption
async function decryptJsonData(
  base64Key: string,
  iv: string,
  ciphertext: string,
  authTag: string
) {
  // Convert key, ciphertext, and auth tag from base64 strings to byte arrays
  const key = base64ToUint8Array(base64Key);
  const cipherBytes = base64ToUint8Array(ciphertext);
  const tagBytes = base64ToUint8Array(authTag);

  // Combine ciphertext and auth tag bytes into one array
  const combined = new Uint8Array(cipherBytes.length + tagBytes.length);
  combined.set(cipherBytes);
  combined.set(tagBytes, cipherBytes.length);

  // Convert iv (initialization vector) to byte array
  const ivBytes = base64ToUint8Array(iv);

  // Import the cryptographic key for AES-GCM
  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    key,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );

  // Decrypt the combined byte payload using AES-GCM
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: ivBytes,
    },
    cryptoKey,
    combined
  );

  // Decode decrypted buffer into a string and parse as JSON
  const decoder = new TextDecoder();
  const jsonString = decoder.decode(decryptedBuffer);
  return JSON.parse(jsonString);
}

// Load (decrypt and read) the expert mode password from an encrypted API endpoint
export const loadPassword = async () => {
  try {
    // Fetch encrypted configuration data from server
    const res = await fetch(SITE_URL + '/api.json');
    if (!res.ok) {
      throw new Error(`Failed to load key: ${res.status} ${res.statusText}`);
    }
    const encryptedData = await res.json();

    // Decrypt the JSON data
    const data = await decryptJsonData(
      ENCRYPTION_KEY,
      encryptedData.iv,
      encryptedData.ciphertext,
      encryptedData.authTag
    );

    // Ensure the password exists in the decrypted data
    if (!data || !data.EXPERT_MODE_PASSWORD) {
      throw new Error('Password not found in configuration');
    }

    return data.EXPERT_MODE_PASSWORD;
  } catch (error) {
    throw new Error('Something went wrong');
  }
};

// Check user password against the expert mode password from the server
export const checkPassword = async (password: string) => {
  const expertModePassword = await loadPassword(); // Load and decrypt password
  return expertModePassword === password;          // Compare input with actual password
};