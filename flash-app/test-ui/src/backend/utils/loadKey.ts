export const loadOpenAIKey = async (): Promise<string> => {
  try {
    console.log("Attempting to load API key from api.json...");
    const res = await fetch("./api.json");

    if (!res.ok) {
      console.error(
        `Failed to fetch api.json: ${res.status} ${res.statusText}`
      );
      throw new Error(
        `Failed to load API key: ${res.status} ${res.statusText}`
      );
    }

    console.log("Successfully fetched api.json, parsing response...");
    const data = await res.json();
    console.log("API configuration loaded:", {
      hasKey: !!data?.[0]?.OPENAI_API_KEY
    });

    if (!data || !Array.isArray(data) || data.length === 0) {
      throw new Error("Invalid api.json format: expected non-empty array");
    }

    if (!data[0] || !data[0].OPENAI_API_KEY) {
      throw new Error("API key not found in configuration");
    }

    const apiKey = data[0].OPENAI_API_KEY;
    if (!apiKey || typeof apiKey !== "string" || apiKey.trim() === "") {
      throw new Error("Invalid API key format");
    }

    console.log("Successfully loaded API key");
    return apiKey;
  } catch (error: unknown) {
    console.error("Error loading OpenAI API key:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    throw new Error(
      `Failed to load OpenAI API key: ${errorMessage}. Please check your configuration.`
    );
  }
};
