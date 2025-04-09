import { loadOpenAIKey } from "./loadKey.ts";
import type { ChatCompletionResponse, ChatPrompt } from "../types/index.ts";
export async function getChatAnswer(
  prompt: string,
  model: "gpt-4o" | Object
): Promise<string> {
  try {
    const apiKey = await loadOpenAIKey();

    let parsedPrompt: ChatPrompt;
    try {
      parsedPrompt = JSON.parse(prompt);
    } catch (error) {
      console.warn("Failed to parse prompt as JSON, using default format");
      parsedPrompt = {
        systemPrompt:
          "You are a helpful assistant that always responds in valid JSON format.",
        userPrompt: prompt
      };
    }

    console.log("Sending request to OpenAI with prompts:", {
      system: parsedPrompt.systemPrompt,
      user: parsedPrompt.userPrompt
    });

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

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API Error Response:", errorText);

      try {
        const errorJson = JSON.parse(errorText);
        throw new Error(
          `OpenAI API Error: ${errorJson.error?.message || "Unknown error"}`
        );
      } catch (e) {
        throw new Error(
          `OpenAI API Error: ${response.status} ${response.statusText}`
        );
      }
    }

    const data: ChatCompletionResponse = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid response format from OpenAI API");
    }

    const content = data.choices[0].message.content;

    try {
      JSON.parse(content);
      console.log("raw data from openai:", content);
    } catch (e) {
      throw new Error("OpenAI response is not valid JSON");
    }

    return content;
  } catch (error) {
    console.error("Error in getChatAnswer:", error);
    throw error;
  }
}

export async function generateImage(
  prompt: string,
  model: "dall-e-3" | "dall-e-2" | Object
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
  ideas: any[],
  idea_prompt: string,
  image_prompt: string
) => {
  const ideasToTranslate = ideas.map((idea) => ({
    name: idea.name,
    score: idea.score,
    description: idea.description,
    imagePrompt: idea.imagePrompt
  }));

  const prompt = `Translate the following content to English if not already in the expected language.

Return a JSON object with the following structure:

\`\`\`json
{
  "translatedIdeas": [
    {
      "name": "translated or original name",
      "description": "translated or original description",
      "score": "original score",
      "imagePrompt": "translated or original imagePrompt"
    }
    // ... more ideas
  ],
  "translatedTemplates": {
    "idea_prompt": "translated or original idea_prompt",
    "image_prompt_template": "translated or original image_prompt_template"
  }
}
\`\`\`

Rules:
- If texts are already in English, return them as they are without modifying formatting.
- If they are in a different language, translate them to English.
- If the language is English, replace "出力は全て日本語です" with "出力はすべて英語です". Otherwise, keep it unchanged.
- Do not make any other modifications beyond translation.

Here is the content to translate:

Ideas:
${JSON.stringify(ideasToTranslate, null, 2)}

Templates:
- idea_prompt: ${idea_prompt}
- image_prompt_template: ${image_prompt}`;
  let chatResponse: any;

  console.log("Openai translating...");
  const model = "gpt-4o";
  chatResponse = await getChatAnswer(prompt, model);

  try {
    const parsedResponse = JSON.parse(chatResponse);
    console.log("translated ideas: ", parsedResponse);
    return {
      translatedIdeas: parsedResponse.translatedIdeas,
      translatedTemplates: parsedResponse.translatedTemplates
    };
  } catch (error) {
    console.error("Failed to parse JSON response:", chatResponse, error);
    return null;
  }
};
