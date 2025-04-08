import type {
  GenerateImageBanner,
  GenerationOptions,
  CreateGenerationDto,
  Generation,
  UpdateGenerationDto
} from "../types/index.ts";
import {
  listGenerations,
  insertGeneration,
  getGenerationById,
  updateGeneration
} from "../database/generation.ts";
import { listPins } from "../database/pin.ts";
import {
  insertBanner,
  getBannerById,
  updateBanner,
  getBannersByGenerationId
} from "../database/banner.ts";

import {
  getIdeaPrompt,
  getImagePrompt,
  default_params,
  models
} from "../utils/index.ts";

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

export const filterGenerations = async (filterType: string) => {
  try {
    const generations = (await listGenerations()) as Generation[];

    let pinnedBannerIds = new Set<number>();
    if (filterType === "pinned") {
      const pinnedBanners = await listPins();
      pinnedBannerIds = new Set(pinnedBanners.map((banner) => banner.id));
    }

    const generationsWithBanners = await Promise.all(
      generations.map(async (generation) => {
        let banners = await getBannersByGenerationId(generation.id);

        banners = banners.sort((a, b) => {
          if (a.image_generated && !b.image_generated) return -1;
          if (!a.image_generated && b.image_generated) return 1;

          const dateA = new Date(a.updated_date).getTime();
          const dateB = new Date(b.updated_date).getTime();

          return dateB - dateA;
        });

        let filteredBanners = banners;

        if (filterType === "pinned") {
          filteredBanners = banners.filter((banner) =>
            pinnedBannerIds.has(banner.id)
          );
        }

        if (filterType === "updated") {
          filteredBanners = banners.filter((banner) => {
            const createdDate = new Date(banner.created_date).getTime();
            const updatedDate = new Date(banner.updated_date).getTime();
            return updatedDate > createdDate;
          });
        }
        if (filterType === "image_generated") {
          filteredBanners = banners.filter((banner) => {
            const imageGenerated = banner.image_generated;
            if (imageGenerated) {
              console.log("Image generated :", imageGenerated);
              return true;
            }
            return false;
          });
        }

        return {
          ...generation,
          banners: filteredBanners
        };
      })
    );

    const sortedGenerations = generationsWithBanners.sort((a, b) => {
      const hasImageFileA = a.banners.some((banner) => banner.image_generated);
      const hasImageFileB = b.banners.some((banner) => banner.image_generated);

      if (hasImageFileA && !hasImageFileB) return -1;
      if (!hasImageFileA && hasImageFileB) return 1;
      const latestUpdateA = Math.max(
        ...a.banners.map((banner) => new Date(banner.updated_date).getTime())
      );
      const latestUpdateB = Math.max(
        ...b.banners.map((banner) => new Date(banner.updated_date).getTime())
      );
      return latestUpdateB - latestUpdateA;
    });

    let filteredGenerations;

    switch (filterType) {
      case "pinned":
      case "updated":
        filteredGenerations = sortedGenerations.filter(
          (generation) => generation.banners.length > 0
        );
        break;
      case "image_generated":
        filteredGenerations = sortedGenerations.filter((generation) =>
          generation.banners.some((banner) => banner.image_generated)
        );
        break;
      case "all":
      default:
        filteredGenerations = sortedGenerations;
        break;
    }

    return filteredGenerations;
  } catch (error) {
    console.error("Error in filterGenerations:", error);
    throw error;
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
          const translatedIdea = ideas?.[index];
          const fullImagePrompt = `${
            templates?.image_prompt_template || image_prompt_template
          } ${translatedIdea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: genId,
            name: translatedIdea?.name || idea.name || "No Banner provided",
            description:
              translatedIdea?.description ||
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
      ideas.map(async (idea: any, index: any) => {
        try {
          const translatedIdea = ideas?.[index];
          const fullImagePrompt = `${
            templates?.image_prompt_template || image_prompt_template
          } ${translatedIdea?.imagePrompt || idea.imagePrompt}`.trim();

          const bannerData = {
            generation_id: generationId,
            name: translatedIdea?.name || idea.name || "No Banner provided",
            description:
              translatedIdea?.description ||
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

export const generateImage = async (banner_id: GenerateImageBanner) => {
  const banner = await getBannerById(banner_id);
  if (!banner) {
    throw new Error("Banner not found");
  }

  const image_prompt = banner.image_prompt;
  let imageBlob;

  if (models.image.VertexAI.status) {
    console.log("Gemini image generating...");
    imageBlob = await models.image.VertexAI.handler(
      image_prompt,
      models.image.VertexAI.models[0]
    );
  } else if (models.image.OpenAI.status) {
    console.log("OpenAI image generating...");
    imageBlob = await models.image.OpenAI.handler(
      image_prompt,
      models.image.OpenAI.models[0]
    );
  } else if (models.image.Firefly.status) {
    console.log("FireFly image generating...");
    imageBlob = await models.image.Firefly.handler(image_prompt);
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
