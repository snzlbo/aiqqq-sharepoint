const siteUrl =
  'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/Style%20Library';

export const loadOpenAIKey = async (): Promise<string> => {
  try {
    const res = await fetch(
      siteUrl + '/api.json'
    ); // currently we dont have api.json because github push statement rejects this action, pls if you want to test this code , you have to add api,json with api key
    if (!res.ok) {
      throw new Error(
        `Failed to load API key: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();

    if (!data || !data[0] || !data[0].OPENAI_API_KEY) {
      throw new Error("API key not found in configuration");
    }

    return data[0].OPENAI_API_KEY;
  } catch (error) {
    console.error("Error loading OpenAI API key:", error);
    throw new Error(
      "Failed to load OpenAI API key. Please check your configuration."
    );
  }
};

export const loadGeminiKey = async (): Promise<string> => {
  try {
    const res = await fetch(siteUrl + '/api.json'); // currently we dont have api.json because github push statement rejects this action, pls if you want to test this code , you have to add api,json with api key
    if (!res.ok) {
      throw new Error(
        `Failed to load API key: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();

    if (!data || !data[0] || !data[0].GEMINI_API_KEY) {
      throw new Error("API key not found in configuration");
    }

    return data[0].GEMINI_API_KEY;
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
    const res = await fetch(siteUrl + '/api.json');
    if (!res.ok) {
      throw new Error(
        `Failed to load Firefly credentials: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();

    if (
      !data ||
      !data[0] ||
      !data[0].FIREFLY_SERVICES_CLIENT_ID ||
      !data[0].FIREFLY_SERVICES_CLIENT_SECRET ||
      !data[0].FIREFLY_SERVICES_ACCESS_TOKEN
    ) {
      throw new Error("Firefly credentials not found in configuration");
    }

    return {
      clientId: data[0].FIREFLY_SERVICES_CLIENT_ID,
      clientSecret: data[0].FIREFLY_SERVICES_CLIENT_SECRET,
      accessToken: data[0].FIREFLY_SERVICES_ACCESS_TOKEN,
    };
  } catch (error) {
    console.error("Error loading Firefly credentials:", error);
    throw new Error(
      "Failed to load Firefly credentials. Please check your configuration."
    );
  }
};
