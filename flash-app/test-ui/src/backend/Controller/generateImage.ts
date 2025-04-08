import { getBannerById, updateBanner } from "../database/banner.ts";
import type { GenerateImageBanner } from "../types/index.ts";
import { models } from "../utils/index.ts";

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
  } else {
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
