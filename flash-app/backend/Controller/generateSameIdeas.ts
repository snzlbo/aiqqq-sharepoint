import { getGenerationById, updateGeneration } from "../database/generation.ts";
import { insertBanner } from "../database/banner.ts";
import type { UpdateGenerationDto } from "../types/index.ts";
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
    let ideas;
    if (models.idea.VertexAI.status) {
      console.log("Gemini same idea generating...");
      const response = await models.idea.VertexAI.handler(
        generation.idea_prompt,
        models.idea.VertexAI.models[0]
      );
      if (!response || !response.ideas || !Array.isArray(response.ideas)) {
        console.error("Invalid Gemini response format:", response);
        throw new Error("Invalid response format: missing ideas array");
      }
      ideas = response.ideas;
    } else {
      console.log("OpenAI same idea generating...");
      const chatResponse = await models.idea.OpenAI.handler(
        generation.idea_prompt,
        models.idea.OpenAI.models[0]
      );

      const parsedResponse = JSON.parse(chatResponse);
      ideas = parsedResponse.ideas;
    }

    const image_prompt_template = getImagePrompt();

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
      ideas.map(async (idea, index: any) => {
        try {
          const idea = ideas?.[index];
          const fullImagePrompt = `${
            templates?.image_prompt_template || image_prompt_template
          } ${idea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: generationId,
            name: idea?.name || idea.name || "No Banner provided",
            description:
              idea?.description ||
              idea.description ||
              "No description provided",
            idea_prompt: templates?.idea_prompt || generation.idea_prompt,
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
