import { loadGeminiKey } from "./loadKey.ts";
import { GoogleGenerativeAI } from "@google/generative-ai";

const getGeminiClient = async () => {
  const key = await loadGeminiKey();
  return new GoogleGenerativeAI(key);
};

const getAccessToken = async () => {
  try {
    const key = await loadGeminiKey();
    return key;
  } catch (error) {
    console.error("Error getting access token:", error);
    throw error;
  }
};

export const getChatAnswer = async (prompt: string) => {
  try {
    const genAI = await getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const isIdeaGeneration = !prompt.includes("translatedIdeas");

    const systemPrompt = isIdeaGeneration
      ? "You are an AI that generates creative ideas in JSON format. Always respond with a single JSON object containing an 'ideas' array. Each idea must have 'name', 'description', 'score', and 'imagePrompt' fields. Do not include any explanations, templates, or additional text."
      : "You are an AI that translates content into the specified language. Always respond with a single JSON object matching the exact structure specified in the prompt. Do not include any explanations, templates, or additional text.";

    const formattedPrompt = `${systemPrompt}\n\n${prompt}`;

    const result = await model.generateContent([
      {
        text: formattedPrompt,
      },
    ]);

    const response = await result.response;
    const text = response.text();

    console.log("Raw Gemini response:", text);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("No JSON object found in response:", text);
      throw new Error("No valid JSON structure found in response");
    }

    const jsonText = jsonMatch[0];
    try {
      const parsed = JSON.parse(jsonText);

      if (isIdeaGeneration && (!parsed.ideas || !Array.isArray(parsed.ideas))) {
        throw new Error("Response missing required 'ideas' array");
      }

      console.log("Parsed Gemini response:", parsed);
      return parsed;
    } catch (e) {
      console.error("Failed to parse JSON:", jsonText);
      throw new Error("Invalid JSON structure in response");
    }
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string) => {
  try {
    const apiKey = await getAccessToken();
    const model = "gemini-1.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt.trim() }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 1,
        topP: 1,
        maxOutputTokens: 2048,
      },
    };

    console.log("Sending image generation request to Gemini...");
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Image generation API error:", errorData);
      throw new Error(
        `Image generation failed: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    console.log(
      "Received response from Gemini:",
      JSON.stringify(data, null, 2)
    );

    if (!data.candidates?.[0]?.content?.parts) {
      throw new Error("Invalid response structure from Gemini API");
    }

    const parts = data.candidates[0].content.parts;
    for (const part of parts) {
      if (part.text && part.text.includes("data:image")) {
        const base64Match = part.text.match(/data:image\/[^;]+;base64,([^"]+)/);
        if (base64Match) {
          console.log("Found image data in response");
          const base64 = base64Match[1];
          const byteCharacters = atob(base64);
          const byteArray = new Uint8Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteArray[i] = byteCharacters.charCodeAt(i);
          }
          return new Blob([byteArray], { type: "image/png" });
        }
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error in generateImage:", error);
    throw error;
  }
};
