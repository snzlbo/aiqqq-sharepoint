import { loadGeminiKey } from "./loadKey.ts";
import { GoogleGenerativeAI } from "@google/generative-ai";

const getGeminiClient = async () => {
  const key = await loadGeminiKey();
  return new GoogleGenerativeAI(key);
};
export const getChatAnswer = async (prompt: string, modelName: string) => {
  try {
    const genAI = await getGeminiClient();
    const model = genAI.getGenerativeModel({
      model: modelName || "gemini-2.0-flash"
    });

    const formattedPrompt = `${prompt}\n\nPlease respond in this exact JSON format:\n{\n  "ideas": [\n    {\n      "name": "...",\n      "description": "...",\n      "score": "...",\n      "imagePrompt": "..." \n    },\n    ...\n  ]\n}`;

    const result = await model.generateContent([{ text: formattedPrompt }]);
    const response = await result.response;
    const text = await response.text();

    let jsonStr = text;

    const jsonMatch =
      text.match(/```json\s*([\s\S]*?)\s*```/) ||
      text.match(/```\s*([\s\S]*?)\s*```/) ||
      text.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      jsonStr = jsonMatch[1] || jsonMatch[0];
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(jsonStr.trim());

      if (Array.isArray(parsedJson)) {
        parsedJson = { ideas: parsedJson };
      }
    } catch (error) {
      console.error("Failed to parse JSON:", error);
      throw new Error("Gemini response is not valid JSON");
    }

    if (!parsedJson.ideas || !Array.isArray(parsedJson.ideas)) {
      throw new Error("Response JSON does not contain a valid 'ideas' array");
    }

    parsedJson.ideas = parsedJson.ideas.map((idea: any) => ({
      name: idea.name || "",
      description: idea.description || "",
      score: idea.score || "",
      imagePrompt: idea.imagePrompt || ""
    }));
    console.log("raw data from gemini:", parsedJson);
    return parsedJson;
  } catch (error) {
    console.error("Error generating content from Gemini:", error);
    throw error;
  }
};
export const generateImage = async (prompt: string, model: string) => {};
