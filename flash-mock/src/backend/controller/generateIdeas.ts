import { insertGeneration } from "../database/generation.ts";
import { insertBanner } from "../database/banner.ts";
import type { CreateGenerationDto, GenerationOptions } from "../types/index.ts";
import { getIdeaPrompt, getImagePrompt } from "../utils/index.ts";
import { translate } from "../utils/openaiApi.ts";
import { defaultParams, model } from "../utils/index.ts";

if (!defaultParams) {
  throw new Error("Prompt template not found");
}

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

    const ideaPrompt = getIdeaPrompt(theme, keywords);

    const imagePromptTemplate = getImagePrompt();

    const generationData: CreateGenerationDto = {
      theme,
      keywords,
      idea_prompt: ideaPrompt,
      error_message: "",
      created_date: new Date().toLocaleString()
    };

    const genId = await insertGeneration(generationData);
    console.log("idea generate request loading...");

    let ideas;
    let response;

    response = await model[defaultParams.idea_model].generateIdea(ideaPrompt);

    const parsedResponse =
      typeof response === "string" ? JSON.parse(response) : response;
    ideas = parsedResponse.ideas;

    let templates: any;
    if (defaultParams?.language === "en") {
      const translatedContent = await translate(
        ideas,
        ideaPrompt,
        imagePromptTemplate
      );
      ideas = translatedContent?.translatedIdeas;
      templates = translatedContent?.translatedTemplates;
    }

    const banners = await Promise.all(
      ideas.map(async (idea: any, index: any) => {
        try {
          const idea = ideas?.[index];
          const fullImagePrompt = `${
            templates?.image_prompt_template || imagePromptTemplate
          } ${idea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: genId,
            name: idea?.name || idea.name || "No Banner provided",
            description:
              idea?.description ||
              idea.description ||
              "No description provided",
            idea_prompt: templates?.idea_prompt || ideaPrompt,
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
