import type { Generation } from "../types/index.ts";
import { listGenerations } from "../database/generation.ts";
import { listPins } from "../database/pin.ts";
import { getBannersByGenerationId } from "../database/banner.ts";

export const filterGenerations = async (filterType: string) => {
  try {
    const generations = (await listGenerations()) as Generation[];

    const pinnedBanners = await listPins();
    const pinnedBannerIds = new Set(pinnedBanners.map((banner) => banner.id));

    const generationsWithBanners = await Promise.all(
      generations.map(async (generation) => {
        let banners = await getBannersByGenerationId(generation.id);

        banners = banners.sort((a, b) => {
          const aPinned = pinnedBannerIds.has(a.id);
          const bPinned = pinnedBannerIds.has(b.id);
          const aGenerated = a.image_generated;
          const bGenerated = b.image_generated;

          const getWeight = (isPinned: boolean, isGenerated: boolean) => {
            if (isPinned && isGenerated) return 3;
            if (isGenerated) return 2;
            if (isPinned) return 1;
            return 0;
          };

          const weightA = getWeight(aPinned, aGenerated);
          const weightB = getWeight(bPinned, bGenerated);

          return weightB - weightA;
        });

        let filteredBanners = banners;

        if (filterType === "pinned") {
          filteredBanners = banners.filter((banner) =>
            pinnedBannerIds.has(banner.id)
          );
        }

        if (filterType === "image_generated") {
          filteredBanners = banners.filter((banner) => banner.image_generated);
        }

        filteredBanners = filteredBanners.map((banner) => {
          return {
            ...banner,
            pinned: pinnedBannerIds.has(banner.id),
          };
        })

        return {
          ...generation,
          banners: filteredBanners
        };
      })
    );

    // Sort generations based on highest banner weight
    const sortedGenerations = generationsWithBanners.sort((a, b) => {
      const getMaxWeight = (banners: any[]) => {
        return Math.max(
          ...banners.map((banner) => {
            const isPinned = pinnedBannerIds.has(banner.id);
            const isGenerated = banner.image_generated;
            if (isPinned && isGenerated) return 3;
            if (isGenerated) return 2;
            if (isPinned) return 1;
            return 0;
          }),
          0
        );
      };

      const weightA = getMaxWeight(a.banners);
      const weightB = getMaxWeight(b.banners);

      return weightB - weightA;
    });

    let filteredGenerations;

    switch (filterType) {
      case "pinned":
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
