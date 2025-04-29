import { getLastPromptTemplate } from "@backend/database/prompt.ts";
import { getBannerById, updateBanner } from "../database/banner.ts";
import { model } from "../utils/index.ts";

export const generateImage = async (banner_id: number) => {
  const defaultParams = await getLastPromptTemplate();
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
  await updateBanner(
    Number(banner_id),
    update_banner_data
  );
  // console.log("updated banner data:", updated_data);
};
