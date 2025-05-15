import { insertGeneration, updateGeneration } from "../database/generation.ts";
import { insertBanner } from "../database/banner.ts";
import type { CreateGenerationDto, GenerationOptions, UpdateGenerationDto } from "../types/index.ts";
import { getIdeaPrompt, getImagePrompt } from "../utils/index.ts";
import { translate } from "../utils/openaiApi.ts";
import { model } from "../utils/index.ts";
import { getLastPromptTemplate } from "@backend/database/prompt.ts";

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

    const ideaPrompt = await getIdeaPrompt(theme, keywords);

    const generationData: CreateGenerationDto = {
      theme,
      keywords,
      idea_prompt: ideaPrompt,
      error_message: "",
      created_date: new Date().toLocaleString(),
      updated_date: new Date().toLocaleString(),
      is_new: true
    };

    const genId = await insertGeneration(generationData);
    return genId
  } catch (error) {
    console.error("Generation failed:", error);
    throw error;
  }
};


export const startGenerateIdeas = async ({ theme, keywords }: GenerationOptions, genId: number) => {
  try {
    const defaultParams = await getLastPromptTemplate();
    if (!theme || typeof theme !== "string" || theme.trim() === "") {
      throw new Error("Theme cannot be empty.");
    }

    if (!Array.isArray(keywords)) {
      throw new Error("Keywords must be an array.");
    }

    if (keywords.length > 3) {
      throw new Error("Maximum number of keywords is 3.");
    }

    const ideaPrompt = await getIdeaPrompt(theme, keywords);
    let imagePromptTemplate = await getImagePrompt();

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
            generation_id: genId,
            name: idea?.name || idea?.tagline,
            description: idea?.description || idea.summary,
            idea_prompt: ideaPrompt,
            image_prompt: fullImagePrompt,
            score: idea.score?.toString() || "No score provided",
            created_date: new Date().toLocaleString(),
            updated_date: new Date().toLocaleString(),
            keywords: keywords
          };
          const bannerId = await insertBanner(bannerData);
          return { ...bannerData, id: bannerId };
        } catch (error) {
          console.error("Error processing idea:", error);
          return null;
        }
      })
    );
    const newGenerationData: UpdateGenerationDto = {
      theme,
      keywords,
      idea_prompt: ideaPrompt,
      error_message: "",
      updated_date: new Date().toLocaleString(),
      is_new: false
    };
    await updateGeneration(
      genId,
      newGenerationData
    );

    return {
      generationId: genId,
      banners: banners.filter(Boolean)
    };
  } catch (error) {
    console.error("Generation failed:", error);
    throw error;
  }
}