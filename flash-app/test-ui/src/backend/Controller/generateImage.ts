import { getBannerById, updateBanner } from "../database/banner.ts";
import type { GenerateImageBanner } from "../types/index.ts";
import { defaultParams, model } from "../utils/index.ts";

export const generateImage = async (banner_id: GenerateImageBanner) => {
  const banner = await getBannerById(banner_id);
  if (!banner) {
    throw new Error("Banner not found");
  }

  const imagePrompt = banner.image_prompt;
  let imageBlob: any;
  imageBlob = await model[defaultParams.image_model].generateImage(imagePrompt);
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
