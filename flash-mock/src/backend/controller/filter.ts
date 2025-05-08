import type { Generation } from "../types/index.ts";
import { listGenerations } from "../database/generation.ts";
import { listPins } from "../database/pin.ts";
import { getBannersByGenerationId } from "../database/banner.ts";
import { type FilterCriteria } from '@types/filter.types.ts'

export const filterGenerations = async (filterType: FilterCriteria = "none") => {
  try {
    const generations = (await listGenerations()) as Generation[];

    const pinnedBanners = await listPins();
    const pinnedBannerIds = new Set(pinnedBanners.map((banner) => banner.id));

    const generationsWithBanners = await Promise.all(
      generations.map(async (generation) => {
        let banners = await getBannersByGenerationId(generation.id);
        banners = banners.map((banner) => {
          let imageUrl = '';
          if (banner.image_file) {
            imageUrl = URL.createObjectURL(
              banner.image_file instanceof Blob
                ? banner.image_file
                : new Blob([banner.image_file], { type: "image/png" })
            );
          }
          return {
            ...banner,
            s3_url: imageUrl
          }
        })
        let filteredBanners = banners;

        if (filterType === "bookmark") {
          filteredBanners = banners.filter((banner) =>
            pinnedBannerIds.has(banner.id)
          );
        }

        if (filterType === "url") {
          filteredBanners = banners.filter((banner) => banner.image_generated);
        }

        filteredBanners = filteredBanners.map((banner) => {
          return {
            ...banner,
            pinned: pinnedBannerIds.has(banner.id),
          };
        })

        filteredBanners = filteredBanners.map((banner) => {
          const newHierarchy = banner.s3_url !== '' ? (banner.pinned ? 0 : 1) : banner.pinned ? 2 : 3
          return {
              ...banner,
              loaded: true,
              hierarchy: newHierarchy,
          }
        })

        filteredBanners = filteredBanners.sort((a, b) => {
          if (a.hierarchy === 3 && b.hierarchy === 3)  {
              return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
          }
          return a.hierarchy - b.hierarchy
        });
        return {
          ...generation,
          banners: filteredBanners
        };
      })
    );

    const sortedGenerations = generationsWithBanners.sort((a, b) => {
      return new Date(b.updated_date).getTime() - new Date(a.updated_date).getTime();
    });

    let filteredGenerations;

    switch (filterType) {
      case "bookmark":
        filteredGenerations = sortedGenerations.filter(
          (generation) => generation.banners.length > 0
        );
        break;
      case "url":
        filteredGenerations = sortedGenerations.filter((generation) =>
          generation.banners.some((banner) => banner.image_generated)
        );
        break;
      case "none":
      default:
        filteredGenerations = sortedGenerations;
        break;
    }

    return filteredGenerations;
  } catch (error) {
    // console.error("Error in filterGenerations:", error);
    throw error;
  }
};
