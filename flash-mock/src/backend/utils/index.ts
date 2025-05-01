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

export const getIdeaPrompt = async (theme: string, keywords: string[]) => {
  const defaultParams = await getLastPromptTemplate();
  const [keyword1, keyword2, keyword3] = keywords;
  const promptTemplate = defaultParams?.idea_prompt || "";

  const finalPrompt = promptTemplate
    .replace(/\${theme}/g, theme)
    .replace(/\${keyword1}/g, keyword1 || "")
    .replace(/\${keyword2}/g, keyword2 || "")
    .replace(/\${keyword3}/g, keyword3 || "");

  // console.log("Final prompt:", finalPrompt);
  return finalPrompt;
};

export const getImagePrompt = async () => {
  const defaultParams = await getLastPromptTemplate();
  return `${defaultParams?.image_prompt}`;
};

export const model = {
  "gpt-4o": {
    generateImage: (prompt: string) => {
      throw new Error("Error in with this model");
    },
    generateIdea: (prompt: string) => {
      return openAiChatAnswer(prompt, "gpt-4o");
    }
  },
  "gpt-4o-mini": {
    generateImage: (prompt: string) => {
      throw new Error("Error in with this model");
    },
    generateIdea: (prompt: string) => {
      return openAiChatAnswer(prompt, "gpt-4o-mini");
    }
  },
  "gemini-2.0-flash-001": {
    generateImage: (prompt: string) => {
      throw new Error("Error in with this model");
    },
    generateIdea: (prompt: string) => {
      return vertexAiChatAnswer(prompt, "gemini-2.0-flash-001");
    }
  },
  "gemini-2.0-pro-exp-02-05": {
    generateImage: (prompt: string) => {
      throw new Error("Error in with this model");
    },
    generateIdea: (prompt: string) => {
      return vertexAiChatAnswer(prompt, "gemini-2.0-pro-exp-02-05");
    }
  },
  "dall-e-3": {
    generateImage: (prompt: string) => {
      return openAiGenerateImage(prompt, "dall-e-3");
    },
    generateIdea: (prompt: string) => {
      throw new Error("Error in with this model");
    }
  },
  "dall-e-2": {
    generateImage: (prompt: string) => {
      return openAiGenerateImage(prompt, "dall-e-2");
    },
    generateIdea: (prompt: string) => {
      throw new Error("Error in with this model");
    }
  },
  "imagen-3": {
    generateImage: (prompt: string) => {
      return vertexAiGenerateImage(prompt, "imagen-3");
    },
    generateIdea: (prompt: string) => {
      throw new Error("Error in with this model");
    }
  },
  "firefly": {
    generateImage: (prompt: string) => {
      return adobeGenerateImage(prompt);
    },
    generateIdea: () => {
      throw new Error("Error in generate ideas with firefly function");
    }
  }
};
