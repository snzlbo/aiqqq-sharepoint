import { loadOpenAIKey } from "./loadKey.ts";
import type { ChatCompletionResponse, ChatPrompt } from "../types/index.ts";


export async function getChatAnswer(
  prompt: string,
  model: "gpt-4o" | Object
): Promise<string> {
  try {
    const apiKey = await loadOpenAIKey();

    let parsedPrompt: ChatPrompt = {
        systemPrompt:
          "You are a helpful assistant that always responds in valid JSON format.",
        userPrompt: prompt
      }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: "system",
            content: parsedPrompt.systemPrompt
          },
          {
            role: "user",
            content: parsedPrompt.userPrompt
          }
        ],
        max_tokens: 4000,
        temperature: 0.7,
        response_format: { type: "json_object" },
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0
      })
    });

    // if (!response.ok) {
    //   const errorText = await response.text();
    // }

    const data: ChatCompletionResponse = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid response format from OpenAI API");
    }

    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error in getChatAnswer:", error);
    throw error;
  }
}

export async function generateImage(
  prompt: string,
  model: "dall-e-3" | "dall-e-2"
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

export const translate = async (
  ideas: any[]
) => {
  const ideasToTranslate = ideas.map((idea) => ({
    name: idea?.name || idea?.tagline,
    score: idea.score,
    description: idea?.description || idea?.summary,
    imagePrompt: idea.imagePrompt
  }));

  const systemPrompt = `Translate the given JSON content from Japanese to English without altering the JSON format.

Ensure all translations maintain the original JSON structure and adhere to the contextual meaning of the content.

# Output Format

The output should be in JSON format, with all Japanese text translated into English while keeping the rest of the structure unchanged.`;

  try {
    const apiKey = await loadOpenAIKey();

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `${JSON.stringify(ideasToTranslate, null, 2)}`
          }
        ],
        max_tokens: 8000,
        temperature: 0.7,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0
      })
    });

    
    if (!response.ok) {
      const errorText = await response.text();
    }

    const data: ChatCompletionResponse = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid response format from OpenAI API");
    }

    const content = data.choices[0].message.content;
    const parsedResponse = JSON.parse(content.replace('```json', '').replace('```', ''));

    return parsedResponse
  } catch (error) {
    console.error("Error in getChatAnswer:", error);
    throw error;
  }

};
