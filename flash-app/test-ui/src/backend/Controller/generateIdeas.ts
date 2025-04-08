import { insertGeneration } from "../database/generation.ts";
import { insertBanner } from "../database/banner.ts";
import type { CreateGenerationDto, GenerationOptions } from "../types/index.ts";
import { getIdeaPrompt, getImagePrompt } from "../utils/index.ts";
import { models } from "../utils/index.ts";
import { default_params } from "../utils/index.ts";

const validIdeaModels = ["OpenAI", "VertexAI"];
const validImageModels = ["OpenAI", "VertexAI", "Firefly"];

if (!default_params) {
  throw new Error("Prompt template not found");
}

if (!validIdeaModels.includes(default_params?.idea_model)) {
  throw new Error("Invalid idea model");
}
models.idea[default_params.idea_model].status = true;

if (!validImageModels.includes(default_params?.image_model)) {
  throw new Error("Invalid image model");
}
models.image[default_params.image_model].status = true;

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

    const image_prompt_template = getImagePrompt();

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

    if (models.idea.VertexAI.status) {
      console.log("Gemini chatting...");
      const response = await models.idea.VertexAI.handler(
        idea_prompt,
        models.idea.VertexAI.models[0]
      );
      if (!response || !response.ideas || !Array.isArray(response.ideas)) {
        console.error("Invalid Gemini response format:", response);
        throw new Error("Invalid response format: missing ideas array");
      }
      ideas = response.ideas;
    } else if (models.idea.OpenAI.status) {
      console.log("Openai chatting...");
      const chatResponse = await models.idea.OpenAI.handler(
        idea_prompt,
        models.idea.OpenAI.models[0]
      );

      const parsedResponse = JSON.parse(chatResponse);
      ideas = parsedResponse.ideas;
    }
    let templates;
    if (default_params?.language === "en") {
      const translatedContent = await models.idea.OpenAI.translate(
        ideas,
        idea_prompt,
        image_prompt_template
      );
      ideas = translatedContent?.translatedIdeas;
      templates = translatedContent?.translatedTemplates;
    }

    const banners = await Promise.all(
      ideas.map(async (idea, index) => {
        try {
          const idea = ideas?.[index];
          const fullImagePrompt = `${
            templates?.image_prompt_template || image_prompt_template
          } ${idea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: genId,
            name: idea?.name || idea.name || "No Banner provided",
            description:
              idea?.description ||
              idea.description ||
              "No description provided",
            idea_prompt: templates?.idea_prompt || idea_prompt,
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
