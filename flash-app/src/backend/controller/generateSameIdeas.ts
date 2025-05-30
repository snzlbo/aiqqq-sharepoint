import { getGenerationById, updateGeneration } from '../database/generation.ts';
import { insertBanner } from '../database/banner.ts';
import type { Generation, UpdateGenerationDto } from '../types/index.ts';
import { getIdeaPrompt, getImagePrompt } from '../utils/index.ts';
import { translate } from '../utils/openaiApi.ts';
import { model } from '../utils/index.ts';
import { getLastPromptTemplate } from '@backend/database/prompt.ts';

// Function to update a idea generation record in the indexDB
export const generateSameIdeas = async (generationId: number) => {
  const generation = await getGenerationById(generationId);
  if (!generation) {
    throw new Error('Generation not found');
  }

  const newGenerationData: UpdateGenerationDto = {
    ...generation,
    updated_date: new Date().toLocaleString(),
  };

  // Update generation
  const updatedGeneration = await updateGeneration(
    generationId,
    newGenerationData
  );
  console.log('updated generation', updatedGeneration);
  return generation;
};

// Function to start idea generation and generate banners
export const startGenerateSameIdeas = async (
  generation: Generation,
  keywords: string[]
) => {
  try {
    const defaultParams = await getLastPromptTemplate();

    const ideaPrompt = await getIdeaPrompt(generation.theme, keywords);
    const imagePromptTemplate = await getImagePrompt();

    if (!generation.idea_prompt) {
      throw new Error(
        'Generation idea prompt not found!!! you cant generate same ideas without prompt'
      );
    }
    let ideas;
    let response;

    // Generate ideas using selected model and prompt
    response = await model[defaultParams.idea_model].generateIdea(ideaPrompt);

    const parsedResponse =
      typeof response === 'string' ? JSON.parse(response) : response;
    ideas = parsedResponse.ideas;

    // Translate ideas if language is English
    if (defaultParams?.language === 'en') {
      ideas = await translate(ideas);
    }

    // Create banners for each idea concurrently
    const banners = await Promise.all(
      ideas.map(async (idea: any, index: any) => {
        try {
          const idea = ideas?.[index];
          const fullImagePrompt = imagePromptTemplate
            .replace(/\${generatedImagePrompt}/g, idea.imagePrompt)
            .trim();

          const bannerData = {
            generation_id: generation.id,
            name: idea?.name || idea?.tagline,
            description: idea?.description || idea.summary,
            idea_prompt: ideaPrompt,
            image_prompt: fullImagePrompt,
            score: idea.score?.toString() || 'No score provided',
            created_date: new Date().toLocaleString(),
            updated_date: new Date().toLocaleString(),
            keywords: keywords,
          };

          // Create banner to indexDB
          const bannerId = await insertBanner(bannerData);
          return { ...bannerData, id: bannerId };
        } catch (error) {
          console.error('Error processing idea:', error);
          return null;
        }
      })
    );

    return {
      generationId: generation.id,
      banners: banners.filter(Boolean),
    };
  } catch (error) {
    throw error;
  }
};
