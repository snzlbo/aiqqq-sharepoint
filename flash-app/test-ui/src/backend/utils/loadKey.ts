export const loadOpenAIKey = async (): Promise<string> => {
  try {
    const res = await fetch("/api.json"); // currently we dont have api.json because github push statement rejects this action, pls if you want to test this code , you have to add api,json with api key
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
    const res = await fetch("/api.json"); // currently we dont have api.json because github push statement rejects this action, pls if you want to test this code , you have to add api,json with api key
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
export const loadFireFlyKey = async (): Promise<string> => {
  try {
    const res = await fetch("/api.json"); // currently we dont have api.json because github push statement rejects this action, pls if you want to test this code , you have to add api,json with api key
    if (!res.ok) {
      throw new Error(
        `Failed to load API key: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();

    if (!data || !data[0] || !data[0].FIREFLY_API_KEY) {
      throw new Error("API key not found in configuration");
    }

    return data[0].FIREFLY_API_KEY;
  } catch (error) {
    console.error("Error loading FireFly API key:", error);
    throw new Error(
      "Failed to load FireFly API key. Please check your configuration."
    );
  }
};
