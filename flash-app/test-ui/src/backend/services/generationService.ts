import {
  getChatAnswer as getOpenaiChatAnswer,
  generateImage as generateOpenaiImage
} from "../utils/openaiApi.ts";
import {
  generateImage as generateGeminiImage,
  getChatAnswer as getGeminiChatAnswer
} from "../utils/geminiApi.ts";
import { generateImage as generateFireFlyImage } from "../utils/fireFlyApi.ts";
import {
  insertGeneration,
  getGenerationById,
  updateGeneration
} from "../database/generation.ts";
import {
  getBannerById,
  insertBanner,
  updateBanner
} from "../database/banner.ts";
import type {
  CreateGenerationDto,
  UpdateGenerationDto,
  GenerationOptions,
  GenerateImageBanner
} from "../types/types.ts";
import { getLastPromptTemplate } from "../database/prompt.ts";

const default_params = await getLastPromptTemplate();

const ideaGenModels = {
  OpenAI: ["gpt-4-turbo-preview", "gpt-4-turbo"],
  Google: ["gemini-2.0-flash", "gemini-1.5-flash"]
} as const;

const imageGenModels = {
  OpenAI: ["dall-e-3", "dall-e-2"],
  Google: ["imagen-3"]
} as const;

let isGptModel = false;
let isGeminiModel = false;
let isImagenModel = false;
let isDalleModel = false;
let isFireFlyModel = false;

if (!default_params) {
  throw new Error("Prompt template not found");
}
if (default_params?.idea_model === "ChatGPT") {
  isGptModel = true;
  console.log("ChatGPT model selected on idea generation");
} else if (default_params?.idea_model === "Gemini") {
  isGeminiModel = true;
  console.log("Gemini model selected on idea generation");
} else {
  throw new Error("Invalid idea model");
}

if (default_params?.image_model === "ChatGPT") {
  isDalleModel = true;
  console.log("ChatGPT model selected on image generation");
} else if (default_params?.image_model === "Gemini") {
  isImagenModel = true;
  console.log("Gemini model selected on image generation");
} else if (default_params?.image_model === "Firefly") {
  isFireFlyModel = true;
  console.log("Firefly model selected on image generation");
} else {
  throw new Error("Invalid image model");
}

if (default_params?.language === "English") {
  console.log("English language selected");
} else if (default_params?.language === "Japanese") {
  console.log("Japanese language selected");
} else {
  throw new Error("Invalid language");
}

const getIdeaPrompt = (theme: string, keywords: string[]) => {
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

const getImagePromptTemplate = () => {
  return `${default_params?.image_prompt}`;
};

export const addLanguageOption = async (
  ideas: any[],
  idea_prompt: string,
  image_prompt: string
) => {
  const ideasToTranslate = ideas.map((idea) => ({
    name: idea.name,
    description: idea.description,
    imagePrompt: idea.imagePrompt
  }));

  const prompt = `Translate the following content to "${
    default_params?.language
  }" if not already in the expected language.

Return a JSON object with the following structure:

\`\`\`json
{
  "translatedIdeas": [
    {
      "name": "translated or original name",
      "description": "translated or original description",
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
- If texts are already in "${
    default_params?.language
  }", return them as they are without modifying formatting.
- If they are in a different language, translate them to "${
    default_params?.language
  }".
- If the language is English, replace "出力は全て日本語です" with "出力はすべて英語です". Otherwise, keep it unchanged.
- Do not make any other modifications beyond translation.

Here is the content to translate:

Ideas:
${JSON.stringify(ideasToTranslate, null, 2)}

Templates:
- idea_prompt: ${idea_prompt}
- image_prompt_template: ${image_prompt}`;
  let chatResponse: any;

  if (isGeminiModel) {
    console.log("Gemini translating...");
    chatResponse = await getGeminiChatAnswer(prompt, ideaGenModels.Google[0]);
    try {
      const parsedResponse =
        typeof chatResponse === "string"
          ? JSON.parse(chatResponse)
          : chatResponse;
      return {
        translatedIdeas: parsedResponse.translatedIdeas,
        translatedTemplates: parsedResponse.translatedTemplates
      };
    } catch (error) {
      console.error(
        "Failed to parse JSON response from Gemini:",
        chatResponse,
        error
      );
      return null;
    }
  } else {
    console.log("Openai translating...");
    chatResponse = await getOpenaiChatAnswer(prompt, ideaGenModels.OpenAI[0]);

    try {
      const parsedResponse = JSON.parse(chatResponse);
      return {
        translatedIdeas: parsedResponse.translatedIdeas,
        translatedTemplates: parsedResponse.translatedTemplates
      };
    } catch (error) {
      console.error("Failed to parse JSON response:", chatResponse, error);
      return null;
    }
  }
};
export const generateIdeas = async ({ theme, keywords }: GenerationOptions) => {
  try {
    if (!theme || typeof theme !== "string" || theme.trim() === "") {
      throw new Error("Theme cannot be empty.");
    }

    if (!Array.isArray(keywords)) {
      throw new Error("Keywords must be an array.");
    }

    if (keywords.length > 3) {
      throw new Error("Maximum number of keywords is 3.");
    }

    const idea_prompt = getIdeaPrompt(theme, keywords);

    const image_prompt_template = getImagePromptTemplate();

    const generationData: CreateGenerationDto = {
      theme,
      keywords,
      idea_prompt: idea_prompt,
      error_message: "",
      created_date: new Date().toLocaleString()
    };

    const genId = await insertGeneration(generationData);
    console.log("idea generate request loading...");

    let ideas;

    if (isGeminiModel) {
      console.log("Gemini chatting...");
      const response = await getGeminiChatAnswer(
        idea_prompt,
        ideaGenModels.Google[0]
      );
      if (!response || !response.ideas || !Array.isArray(response.ideas)) {
        console.error("Invalid Gemini response format:", response);
        throw new Error("Invalid response format: missing ideas array");
      }
      ideas = response.ideas;
    } else if (isGptModel) {
      console.log("Openai chatting...");
      const chatResponse = await getOpenaiChatAnswer(
        idea_prompt,
        ideaGenModels.OpenAI[0]
      );
      const parsedResponse = JSON.parse(chatResponse);
      ideas = parsedResponse.ideas;
    }

    const translatedContent = await addLanguageOption(
      ideas,
      idea_prompt,
      image_prompt_template
    );
    const translatedIdeas = translatedContent?.translatedIdeas;
    const translatedTemplates = translatedContent?.translatedTemplates;

    const banners = await Promise.all(
      ideas.map(async (idea, index) => {
        try {
          const translatedIdea = translatedIdeas?.[index];
          const fullImagePrompt = `${
            translatedTemplates?.image_prompt_template || image_prompt_template
          } ${translatedIdea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: genId,
            name: translatedIdea?.name || idea.name || "No Banner provided",
            description:
              translatedIdea?.description ||
              idea.description ||
              "No description provided",
            idea_prompt: translatedTemplates?.idea_prompt || idea_prompt,
            image_prompt: fullImagePrompt,
            score: idea.score?.toString() || "No score provided",
            created_date: new Date().toLocaleString(),
            updated_date: new Date().toLocaleString()
          };

          const bannerId = await insertBanner(bannerData);
          return { ...bannerData, id: bannerId };
        } catch (error) {
          console.error("Error processing idea:", error);
          return null;
        }
      })
    );

    return {
      generationId: genId,
      banners: banners.filter(Boolean)
    };
  } catch (error) {
    console.error("Generation failed:", error);
    throw error;
  }
};

export const generateSameIdeas = async (generationId: number) => {
  try {
    const generation = await getGenerationById(generationId);

    if (!generation) {
      throw new Error("Generation not found");
    }
    const idea_prompt = getIdeaPrompt(generation.theme, generation.keywords);
    console.log("idea prompt by same:", idea_prompt);
    const newGenerationData: UpdateGenerationDto = {
      theme: generation.theme,
      keywords: generation.keywords,
      idea_prompt: idea_prompt,
      error_message: "",
      updated_date: new Date().toLocaleString()
    };
    console.log("generation data", generation);
    const updated_generation = await updateGeneration(
      generationId,
      newGenerationData
    );
    console.log("updated generation", updated_generation);

    if (!generation.idea_prompt) {
      throw new Error(
        "Generation idea prompt not found!!! you cant generate same ideas without prompt"
      );
    }
    const chatResponse = await getOpenaiChatAnswer(
      generation.idea_prompt,
      ideaGenModels.OpenAI[0]
    );
    const parsedResponse = JSON.parse(chatResponse);
    const ideas = parsedResponse.ideas;

    const image_prompt_template = getImagePromptTemplate();
    const translatedContent = await addLanguageOption(
      ideas,
      generation.idea_prompt,
      image_prompt_template
    );

    const translatedIdeas = translatedContent?.translatedIdeas;
    const translatedTemplates = translatedContent?.translatedTemplates;

    const banners = await Promise.all(
      ideas.map(async (idea: any, index: any) => {
        try {
          const translatedIdea = translatedIdeas?.[index];
          const fullImagePrompt = `${
            translatedTemplates?.image_prompt_template || image_prompt_template
          } ${translatedIdea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: generationId,
            name: translatedIdea?.name || idea.name || "No Banner provided",
            description:
              translatedIdea?.description ||
              idea.description ||
              "No description provided",
            idea_prompt:
              translatedTemplates?.idea_prompt || generation.idea_prompt,
            image_prompt: fullImagePrompt,
            score: idea.score?.toString() || "No score provided",

            created_date: new Date().toLocaleString(),
            updated_date: new Date().toLocaleString()
          };

          const bannerId = await insertBanner(bannerData);
          return { ...bannerData, id: bannerId };
        } catch (error) {
          console.error("Error processing idea:", error);
          return null;
        }
      })
    );

    return {
      generationId: generationId,
      banners: banners.filter(Boolean)
    };
  } catch (error) {
    console.error("Generate same banners failed:", error);
    throw error;
  }
};

export const generateImage = async (banner_id: GenerateImageBanner) => {
  const banner = await getBannerById(banner_id);
  if (!banner) {
    throw new Error("Banner not found");
  }

  const image_prompt = banner.image_prompt;
  let imageBlob;

  if (isImagenModel) {
    console.log("Gemini image generating...");
    imageBlob = await generateGeminiImage(
      image_prompt,
      imageGenModels.Google[0]
    );
  } else if (isDalleModel) {
    console.log("OpenAI image generating...");
    imageBlob = await generateOpenaiImage(
      image_prompt,
      imageGenModels.OpenAI[0]
    );
  } else if (isFireFlyModel) {
    console.log("FireFly image generating...");
    imageBlob = await generateFireFlyImage(image_prompt);
  }

  const update_banner_data = {
    image_file: imageBlob,
    image_generated: true,
    updated_date: new Date().toLocaleString()
  };
  const updated_data = await updateBanner(
    Number(banner_id),
    update_banner_data
  );
  console.log("updated banner data:", updated_data);
};
