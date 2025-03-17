import { loadOpenAIKey } from "./loadKey.ts";

export async function generateImage(
  prompt: string,
  model: "dall-e-3" | "dall-e-2" | string
): Promise<Blob> {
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
      size: model === "dall-e-3" ? "1024x1024" : "256x256",
      n: 1,
      response_format: "b64_json"
    })
  });

  if (!response.ok) throw new Error(response.statusText);
  const result = await response.json();

  const base64Image = result.data[0].b64_json;
  const byteChars = atob(base64Image);
  const byteArray = new Uint8Array(byteChars.length);

  for (let i = 0; i < byteChars.length; i++) {
    byteArray[i] = byteChars.charCodeAt(i);
  }

  const blob = new Blob([byteArray], { type: "image/png" });
  return blob;
}
