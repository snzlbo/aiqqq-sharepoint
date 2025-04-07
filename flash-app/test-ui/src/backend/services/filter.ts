import type { Generation } from "../types/index.ts";
import { listGenerations } from "../database/generation.ts";
import { listPins } from "../database/pin.ts";
import { getBannersByGenerationId } from "../database/banner.ts";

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
