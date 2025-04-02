import { loadOpenAIKey, loadGeminiKey } from "./loadKey.ts";
import { GoogleGenAI, PersonGeneration, createUserContent, createPartFromUri } from "@google/genai";


export async function image2Text(imageSrc: string | Blob, prompt: string) {
  const apiKey = await loadOpenAIKey();
  const ai = new GoogleGenAI({ apiKey: apiKey });
  const image = await ai.files.upload({
    file: imageSrc,
  });
  if (!image || !image.uri || !image.mimeType) {
    throw new Error("Image upload failed");
  }
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      createUserContent([
        prompt,
        createPartFromUri(image.uri, image.mimeType),
      ]),
    ],
  });
  return response.text;
}

export async function generateImage(
  prompt: string,
  model: "dall-e-3" | "imagen-3.0-generate-002" | string
): Promise<Blob> {
  let base64Image: string;

  // Use the appropriate model based on the input
  if (model === "imagen-3.0-generate-002") {
    base64Image = await imagen3(prompt, model);
  }
  else {
    base64Image = await dalle3(prompt, model);
  }

  const byteChars = atob(base64Image);
  const byteArray = new Uint8Array(byteChars.length);

  for (let i = 0; i < byteChars.length; i++) {
    byteArray[i] = byteChars.charCodeAt(i);
  }

  const blob = new Blob([byteArray], { type: "image/png" });
  return blob;
}

async function dalle3(prompt: string, model: "dall-e-3" | string, imageSize: string = "1024x1024") {
    const apiKey = await loadOpenAIKey();

    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        prompt: prompt,
        size: imageSize,
        n: 1,
        response_format: "b64_json"
      })
    });
  
    if (!response.ok) throw new Error(response.statusText);
    const result = await response.json();
    return result.data[0].b64_json;
}

async function imagen3(prompt: string, model: "dall-e-3" | string) {
  const apiKey = await loadGeminiKey();
  const ai = new GoogleGenAI({ apiKey: apiKey });

  const response = await ai.models.generateImages({
    model: model,
    prompt: prompt,
    config: {
      numberOfImages: 1,
      personGeneration: PersonGeneration.ALLOW_ALL,
      aspectRatio: "1:1",
    },
  });
  if (response.generatedImages && response.generatedImages.length > 0) {
    return response.generatedImages[0]?.image?.imageBytes ?? "";
  }
  throw new Error("No image was generated!");
}