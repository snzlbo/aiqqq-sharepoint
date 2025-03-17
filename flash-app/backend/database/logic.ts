import { insertBanner } from "./banner.ts";
import { insertGeneration } from "./generation.ts";
import { generateImage } from "../utils/imageApi.ts";
import { getChatAnswer } from "../utils/chatApi.ts";

export const generateBannerFromKeywords = async (
  keywords: string[],
  chatModel = "gpt-4-turbo",
  imageModel = "dall-e-3"
) => {
  try {
    const genId = await insertGeneration({ keywords });
    const chatPrompt = `Using keywords: ${keywords.join(",")}, generate multiple creative banner ideas. For each idea, provide: 
            - name: A catchy tagline
            - description: A brief summary
            - ideaPrompt: A detailed concept
            - imagePrompt: A detailed image generation prompt
            - score: A relevance score from 1-10
            Return in JSON format with an 'ideas' array containing these objects.`;

    const chatResponse = await getChatAnswer(chatPrompt, chatModel);
    const parsedAnswer = JSON.parse(chatResponse).ideas;

    await Promise.all(
      parsedAnswer.map(async (idea: any) => {
        const image_blob = await generateImage(idea.imagePrompt, imageModel);

        await insertBanner({
          generation_id: genId,
          name: idea.name,
          description: idea.description,
          idea_prompt: idea.ideaPrompt,
          image_prompt: idea.imagePrompt,
          score: idea.score.toString(),
          image_file: image_blob
        });
      })
    );

    console.log("Generation completed successfully");
    return genId;
  } catch (error) {
    console.error("Error:", error);
    throw error;
  }
};
