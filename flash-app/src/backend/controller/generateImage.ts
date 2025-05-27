import { getLastPromptTemplate } from '@backend/database/prompt.ts';
import { getBannerById, updateBanner } from '../database/banner.ts';
import { model } from '../utils/index.ts';

// Function to generate an image for a specific banner
export const generateImage = async (banner_id: number) => {
  // Get default parameters 
  const defaultParams = await getLastPromptTemplate();

  // Retrieve banner details by ID
  const banner = await getBannerById(banner_id);

  if (!banner) {
    throw new Error('Banner not found');
  }

  // Get the image prompt from the banner
  const imagePrompt = banner.image_prompt;
  let imageBlob: any;

  // Generate image using the selected model and image prompt
  imageBlob = await model[defaultParams.image_model].generateImage(imagePrompt);

  const update_banner_data = {
    image_file: imageBlob,
    image_generated: true,
    updated_date: new Date().toLocaleString(),
  };

  // Update the banner with the generated image data
  await updateBanner(Number(banner_id), update_banner_data);
};