import { SITE_URL, ENCRYPTION_KEY } from "astro:env/client";

function base64ToUint8Array(base64String: string) {
  const binaryString = window.atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decryptJsonData(
  base64Key: string,
  iv: string,
  ciphertext: string,
  authTag: string
) {
  const key = base64ToUint8Array(base64Key);
  const cipherBytes = base64ToUint8Array(ciphertext);
  const tagBytes = base64ToUint8Array(authTag);
  const combined = new Uint8Array(cipherBytes.length + tagBytes.length);
  combined.set(cipherBytes);
  combined.set(tagBytes, cipherBytes.length);

  const ivBytes = base64ToUint8Array(iv);

  const cryptoKey = await window.crypto.subtle.importKey(
    'raw',
    key, 
    { name: 'AES-GCM' },
    false, 
    ['encrypt', 'decrypt']
  );

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: ivBytes,
    },
    cryptoKey,
    combined
  );

  const decoder = new TextDecoder();
  const jsonString = decoder.decode(decryptedBuffer);
  return JSON.parse(jsonString);
}

export const loadPassword = async () => {
  try {
    const res = await fetch(
      SITE_URL + '/api.json'
    );
    if (!res.ok) {
      throw new Error(
        `Failed to load key: ${res.status} ${res.statusText}`
      );
    }
    const encryptedData = await res.json();
    const data = await decryptJsonData(
      ENCRYPTION_KEY,
      encryptedData.iv,
      encryptedData.ciphertext,
      encryptedData.authTag
    );

    if (!data || !data.EXPERT_MODE_PASSWORD) {
      throw new Error("Password not found in configuration");
    }

    return data.EXPERT_MODE_PASSWORD;
  } catch (error) {
    // console.error("Error loading password:", error);
  }
};

export const checkPassword = async (password: string) => {
    const expertModePassword = await loadPassword()
    return expertModePassword === password
}