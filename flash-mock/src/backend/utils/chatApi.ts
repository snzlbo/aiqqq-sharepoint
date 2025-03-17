import { loadOpenAIKey } from "./loadKey.ts";

interface ChatCompletionResponse {
  choices: {
    index: number;
    message: {
      role: "assistant";
      content: string;
    };
    finish_reason: string;
  }[];
}

interface ChatPrompt {
  systemPrompt: string;
  userPrompt: string;
}

export async function getChatAnswer(
  prompt: string,
  model: string = "gpt-4-turbo-preview"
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

    // Validate that the response is valid JSON
    try {
      JSON.parse(content);
    } catch (e) {
      throw new Error("OpenAI response is not valid JSON");
    }

    return content;
  } catch (error) {
    console.error("Error in getChatAnswer:", error);
    throw error;
  }
}
