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

export const loadOpenAIKey = async (): Promise<string> => {
  try {
    const res = await fetch(
      SITE_URL + '/api.json'
    );
    if (!res.ok) {
      throw new Error(
        `Failed to load API key: ${res.status} ${res.statusText}`
      );
    }
    const encryptedData = await res.json();
    const data = await decryptJsonData(
      ENCRYPTION_KEY,
      encryptedData.iv,
      encryptedData.ciphertext,
      encryptedData.authTag
    );

    if (!data || !data.OPENAI_API_KEY) {
      throw new Error("API key not found in configuration");
    }

    return data.OPENAI_API_KEY;
  } catch (error) {
    console.error("Error loading OpenAI API key:", error);
    throw new Error(
      "Failed to load OpenAI API key. Please check your configuration."
    );
  }
};

export const loadGeminiKey = async (): Promise<string> => {
  try {
    const res = await fetch(SITE_URL + '/api.json'); 
    if (!res.ok) {
      throw new Error(
        `Failed to load API key: ${res.status} ${res.statusText}`
      );
    }
    const encryptedData = await res.json();
    const data = await decryptJsonData(
      ENCRYPTION_KEY,
      encryptedData.iv,
      encryptedData.ciphertext,
      encryptedData.authTag
    );

    if (!data ||  !data.GEMINI_API_KEY) {
      throw new Error("API key not found in configuration");
    }

    return data.GEMINI_API_KEY;
  } catch (error) {
    console.error("Error loading Gemini API key:", error);
    throw new Error(
      "Failed to load Gemini API key. Please check your configuration."
    );
  }
};
export const loadFireflyCredentials = async (): Promise<{
  clientId: string;
  clientSecret: string;
  accessToken: string;
}> => {
  try {
    const res = await fetch(SITE_URL + '/api.json');
    if (!res.ok) {
      throw new Error(
        `Failed to load Firefly credentials: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();

    if (
      !data ||
      !data.FIREFLY_SERVICES_CLIENT_ID ||
      !data.FIREFLY_SERVICES_CLIENT_SECRET ||
      !data.FIREFLY_SERVICES_ACCESS_TOKEN
    ) {
      throw new Error("Firefly credentials not found in configuration");
    }

    return {
      clientId: data.FIREFLY_SERVICES_CLIENT_ID,
      clientSecret: data.FIREFLY_SERVICES_CLIENT_SECRET,
      accessToken: data.FIREFLY_SERVICES_ACCESS_TOKEN,
    };
  } catch (error) {
    console.error("Error loading Firefly credentials:", error);
    throw new Error(
      "Failed to load Firefly credentials. Please check your configuration."
    );
  }
};
