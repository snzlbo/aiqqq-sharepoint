import { loadGeminiKey } from "./loadKey.ts";
import { GoogleGenerativeAI } from "@google/generative-ai";

const getGeminiClient = async () => {
  const key = await loadGeminiKey();
  return new GoogleGenerativeAI(key);
};

export const generateContent = async (prompt: string) => {
  try {
    const genAI = await getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const formattedPrompt = `${prompt}\n\nPlease respond with valid JSON only, containing an 'ideas' array. Do not include any markdown formatting or additional text.`;

    const result = await model.generateContent([
      {
        text: formattedPrompt
      }
    ]);

    const response = await result.response;
    const text = response.text();

    try {
      const parsedJson = JSON.parse(text);
      if (parsedJson.ideas) {
        return parsedJson.ideas;
      }
    } catch (e) {
      const jsonMatch =
        text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const parsedJson = JSON.parse(jsonStr.trim());

      if (!parsedJson.ideas) {
        throw new Error("No ideas found in response JSON");
      }

      return parsedJson.ideas;
    }

    throw new Error("Invalid response format");
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string) => {
  try {
    const apiKey = await loadGeminiKey();
    const projectId = "persona-ai-450601";
    const location = "us-central1";
    const url = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/imagegeneration:predict`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        instances: [
          {
            prompt: prompt
          }
        ],
        parameters: {
          sampleCount: 1,
          aspectRatio: "1:1",
          negativePrompt: "",
          seed: 0,
          guidanceScale: 7.0
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Image generation failed: ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    if (!data.predictions?.[0]?.bytesBase64Encoded) {
      throw new Error("No image data received");
    }

    const imageData = data.predictions[0].bytesBase64Encoded;
    const byteCharacters = atob(imageData);
    const byteArray = new Uint8Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteArray[i] = byteCharacters.charCodeAt(i);
    }
    return new Blob([byteArray], { type: "image/png" });
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};
