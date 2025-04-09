import { getLastPromptTemplate } from "../database/prompt.ts";
import {
  getChatAnswer as openAiChatAnswer,
  generateImage as openAiGenerateImage
} from "./openaiApi.ts";
import {
  getChatAnswer as vertexAiChatAnswer,
  generateImage as vertexAiGenerateImage
} from "./geminiApi.ts";
import { generateImage as adobeGenerateImage } from "./fireflyApi.ts";

export const defaultParams = await getLastPromptTemplate();

export const getIdeaPrompt = (theme: string, keywords: string[]) => {
  const [keyword1, keyword2, keyword3] = keywords;
  const promptTemplate = defaultParams?.idea_prompt || "";

  console.log("Prompt generation inputs:", {
    theme,
    keywords: [keyword1, keyword2, keyword3],
    templateAvailable: !!defaultParams?.idea_prompt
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
  return `${defaultParams?.image_prompt}`;
};

export const vertexaiModel = "gemini-2.0-pro-exp-02-05";
export const openaiModel = "gpt-4o";
export const model = {
  openai: {
    generateImage: (prompt: string) => {
      return openAiGenerateImage(prompt, "dall-e-3");
    },
    generateIdea: (prompt: string) => {
      return openAiChatAnswer(prompt, openaiModel);
    }
  },
  vertexai: {
    generateImage: (prompt: string) => {
      return vertexAiGenerateImage(prompt, "imagen-3");
    },
    generateIdea: (prompt: string) => {
      return vertexAiChatAnswer(prompt, vertexaiModel);
    }
  },
  firefly: {
    generateImage: (prompt: string) => {
      return adobeGenerateImage(prompt);
    },
    generateIdea: () => {
      throw new Error("Error in generate ideas with firefly function");
    }
  }
};
