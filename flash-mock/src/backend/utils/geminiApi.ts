import { loadGeminiKey } from "./loadKey.ts";
import { GoogleGenAI, HarmBlockThreshold, HarmCategory, PersonGeneration, SafetyFilterLevel } from '@google/genai';

const getGeminiClient = async () => {
  const key = await loadGeminiKey();
  return new GoogleGenAI({ apiKey: key });
};

const translate = async (content: string) => {
  const genAI = await getGeminiClient();
  const response = await genAI.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: `You are an expert Translator. You are tasked to translate documents from ja to en.Please provide an accurate translation of this document and return translation text only: ${content}`,
  });
  if (!response.text) {
    return;
  }

  return response.text;
}

export const getChatAnswer = async (prompt: string, modelName: string) => {
  try {
    const genAI = await getGeminiClient();
    
    const response = await genAI.models.generateContent({
      model: modelName || 'gemini-2.0-flash',
      config: {
        systemInstruction: "あなたは優秀なアシスタントです。返答はすべてJSONフォーマットで出力します",
        temperature: 1,
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
          },
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
          },
          {
            category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
            threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
          },
          {
            category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
          },
        ]
      },
      contents: prompt,
    });

    if (!response.text) {
      return;
    }

    const text = response.text;
    let jsonStr = response.text;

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
      // console.error("Failed to parse JSON:", error);
      throw new Error("Gemini response is not valid JSON");
    }

    if (!parsedJson.ideas || !Array.isArray(parsedJson.ideas)) {
      throw new Error("Response JSON does not contain a valid 'ideas' array");
    }

    parsedJson.ideas = parsedJson.ideas.map((idea: any) => ({
      name: idea?.name || idea?.tagline || "",
      description: idea?.description || idea?.summary || "",
      score: idea.score || "",
      imagePrompt: idea.imagePrompt || ""
    }));
    // console.log("raw data from gemini:", parsedJson);
    return parsedJson;
  } catch (error) {
    // console.error("Error generating content from Gemini:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string, model: string) => {
  try {
    const genAI = await getGeminiClient();
    const enPrompt = await translate(prompt)
    
    if (!enPrompt) {
      return
    }

    const response = await genAI.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: enPrompt,
      config: {
        numberOfImages: 1,
        personGeneration: PersonGeneration.ALLOW_ADULT,
        safetyFilterLevel: SafetyFilterLevel.BLOCK_LOW_AND_ABOVE
      },
    });
    if (!response.generatedImages) {
      return;
    }
    for (const generatedImage of response.generatedImages) {
      let base64Image = generatedImage?.image?.imageBytes;
      if (base64Image) {
        const byteChars = atob(base64Image);
        const byteArray = new Uint8Array(byteChars.length);

        for (let i = 0; i < byteChars.length; i++) {
          byteArray[i] = byteChars.charCodeAt(i);
        }

        const blob = new Blob([byteArray], { type: 'image/png' });
        return blob;
      }
    }
  } catch (error) {
    // console.error('Error generating content from Gemini:', error);
    throw error;
  }
};

