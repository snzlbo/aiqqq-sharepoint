import type { Generation } from "../types/index.ts";
import { listGenerations } from "../database/generation.ts";
import { listPins } from "../database/pin.ts";
import { getBannersByGenerationId } from "../database/banner.ts";
import { type FilterCriteria } from '@types/filter.types.ts'

export const filterGenerations = async (filterType: FilterCriteria = "none") => {
  try {
    const generations = (await listGenerations()) as Generation[];
    const pinnedBanners = await listPins();
    const pinnedBannerIds = new Set(pinnedBanners.map(banner => banner.id));

    const generationsWithBanners = await Promise.all(generations.map(async (generation) => {
      let banners = await getBannersByGenerationId(generation.id);
      
      // Map banners to add s3_url, pinned, loaded, and hierarchy
      banners = banners.map(banner => {
        const imageUrl = banner.image_file
          ? URL.createObjectURL(
              banner.image_file instanceof Blob
                ? banner.image_file
                : new Blob([banner.image_file], { type: "image/png" })
            )
          : '';

        const pinned = pinnedBannerIds.has(banner.id);
        const hierarchy =
          imageUrl !== ''
            ? (pinned ? 0 : 1)
            : (pinned ? 2 : 3);

        return {
          ...banner,
          s3_url: imageUrl,
          pinned,
          loaded: true,
          hierarchy,
        };
      });

      // Apply filters based on filterType
      let filteredBanners = banners;
      if (filterType === "bookmark") {
        filteredBanners = banners.filter(banner => banner.pinned);
      } else if (filterType === "url") {
        filteredBanners = banners.filter(banner => banner.image_generated);
      }

      // Sort banners by hierarchy and date if needed
      filteredBanners = filteredBanners.sort((a, b) => {
        if (a.hierarchy === 3 && b.hierarchy === 3) {
          return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
        }
        return a.hierarchy - b.hierarchy;
      });

      return {
        ...generation,
        banners: filteredBanners,
      };
    }));

    // Sort generations by updated_date
    const sortedGenerations = generationsWithBanners.sort(
      (a, b) =>
        new Date(b.updated_date).getTime() - new Date(a.updated_date).getTime()
    );

    let filteredGenerations = sortedGenerations;
    if (filterType === "bookmark") {
      filteredGenerations = sortedGenerations.filter(
        generation => generation.banners.length > 0
      );
    } else if (filterType === "url") {
      filteredGenerations = sortedGenerations.filter(generation =>
        generation.banners.some(banner => banner.image_generated)
      );
    }

    return filteredGenerations;
  } catch (error) {
    throw error;
  }
};