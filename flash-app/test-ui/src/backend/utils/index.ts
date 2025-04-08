import { getLastPromptTemplate } from "../database/prompt.ts";
import {
  getChatAnswer as openAiChatAnswer,
  generateImage as openAiGenerateImage,
  translate
} from "./openaiApi.ts";
import {
  getChatAnswer as vertexAiChatAnswer,
  generateImage as vertexAiGenerateImage
} from "./geminiApi.ts";
import { generateImage as adobeGenerateImage } from "./fireFlyApi.ts";

export const default_params = await getLastPromptTemplate();

export const getIdeaPrompt = (theme: string, keywords: string[]) => {
  const [keyword1, keyword2, keyword3] = keywords;
  const promptTemplate = default_params?.idea_prompt || "";

  console.log("Prompt generation inputs:", {
    theme,
    keywords: [keyword1, keyword2, keyword3],
    templateAvailable: !!default_params?.idea_prompt
  });

  const finalPrompt = promptTemplate
    .replace(/\${theme}/g, theme)
    .replace(/\${keyword1}/g, keyword1 || "")
    .replace(/\${keyword2}/g, keyword2 || "")
    .replace(/\${keyword3}/g, keyword3 || "");

  console.log("Final prompt:", finalPrompt);
  return finalPrompt;
};

export const getImagePrompt = () => {
  return `${default_params?.image_prompt}`;
};

export const models = {
  idea: {
    OpenAI: {
      status: false,
      prompt: "",
      models: ["gpt-4-turbo-preview", "gpt-4-turbo"],
      handler: (prompt: string, model: string) =>
        openAiChatAnswer(prompt, model),
      translate: (ideas: [], idea_prompt: string, image_prompt: string) =>
        translate(ideas, idea_prompt, image_prompt)
    },
    VertexAI: {
      status: false,
      models: ["gemini-2.0-flash", "gemini-1.5-flash"],
      handler: (prompt: string, model: string) =>
        vertexAiChatAnswer(prompt, model)
    }
  },
  image: {
    OpenAI: {
      status: false,
      models: ["dall-e-3", "dall-e-2"],
      handler: (prompt: string, model: string) =>
        openAiGenerateImage(prompt, model)
    },
    VertexAI: {
      status: false,
      models: ["imagen-3"],
      handler: (prompt: string, model: string) =>
        vertexAiGenerateImage(prompt, model)
    },
    Firefly: {
      status: false,
      handler: (prompt: string) => adobeGenerateImage(prompt)
    }
  }
};
