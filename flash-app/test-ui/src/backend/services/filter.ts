import type { Generation } from "../types/types.ts";
import { listGenerations } from "../database/generation.ts";
import { listPins } from "../database/pin.ts";
import { getBannersByGenerationId } from "../database/banner.ts";

export const filterGenerations = async (filterType: string) => {
  try {
    const generations = (await listGenerations()) as Generation[];
    console.log("Fetched generations:", generations.length, generations);

    let pinnedBannerIds = new Set<number>();
    if (filterType === "pinned") {
      const pinnedBanners = await listPins();
      pinnedBannerIds = new Set(pinnedBanners.map((banner) => banner.id));
    }

    const generationsWithBanners = await Promise.all(
      generations.map(async (generation) => {
        let banners = await getBannersByGenerationId(generation.id);

        banners = banners.sort((a, b) => {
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

        return {
          ...generation,
          banners: filteredBanners
        };
      })
    );

    const sortedGenerations = generationsWithBanners.sort((a, b) => {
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
      case "generated_image":
        filteredGenerations = sortedGenerations.filter((generation) =>
          generation.banners.some((banner) => banner.image_file !== null)
        );
        break;

      case "pinned":
      case "updated":
        filteredGenerations = sortedGenerations.filter(
          (generation) => generation.banners.length > 0
        );
        break;

      case "all":
      default:
        filteredGenerations = sortedGenerations;
        break;
    }

    console.log(
      `Filtered (${filterType}):`,
      filteredGenerations.length,
      filteredGenerations
    );

    return filteredGenerations;
  } catch (error) {
    console.error("Error in filterGenerations:", error);
    throw error;
  }
};
