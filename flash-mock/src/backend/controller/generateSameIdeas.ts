import { getGenerationById, updateGeneration } from "../database/generation.ts";
import { insertBanner } from "../database/banner.ts";
import type { UpdateGenerationDto } from "../types/index.ts";
import { getIdeaPrompt, getImagePrompt } from "../utils/index.ts";
import { translate } from "../utils/openaiApi.ts";
import { model } from "../utils/index.ts";
import { getLastPromptTemplate } from "@backend/database/prompt.ts";

export const generateSameIdeas = async (generationId: number) => {
  try {

    const defaultParams = await getLastPromptTemplate();
    const generation = await getGenerationById(generationId);

    if (!generation) {
      throw new Error("Generation not found");
    }
    const ideaPrompt = await getIdeaPrompt(generation.theme, generation.keywords);
    const imagePromptTemplate = await getImagePrompt();

    console.log("idea prompt by same:", ideaPrompt);
    const newGenerationData: UpdateGenerationDto = {
      theme: generation.theme,
      keywords: generation.keywords,
      idea_prompt: ideaPrompt,
      error_message: "",
      updated_date: new Date().toLocaleString(),
      is_new: false
    };
    console.log("generation data", generation);
    const updatedGeneration = await updateGeneration(
      generationId,
      newGenerationData
    );
    console.log("updated generation", updatedGeneration);

    if (!generation.idea_prompt) {
      throw new Error(
        "Generation idea prompt not found!!! you cant generate same ideas without prompt"
      );
    }
    let ideas;
    let response;

    response = await model[defaultParams.idea_model].generateIdea(ideaPrompt);

    const parsedResponse =
      typeof response === "string" ? JSON.parse(response) : response;
    ideas = parsedResponse.ideas;

    if (defaultParams?.language === "en") {
      ideas = await translate(ideas);
    }

    const banners = await Promise.all(
      ideas.map(async (idea: any, index: any) => {
        try {
          const idea = ideas?.[index];
          const fullImagePrompt = imagePromptTemplate.replace(/\${generatedImagePrompt}/g, idea.imagePrompt).trim();

          const bannerData = {
            generation_id: generationId,
            name: idea?.name || idea?.tagline,
            description: idea?.description || idea.summary,
            idea_prompt: generation.idea_prompt,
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
