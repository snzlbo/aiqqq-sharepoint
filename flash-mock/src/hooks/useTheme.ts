import { useStore } from '@nanostores/react'
import { themeArrayStore, themeDetailStore } from '@store/themeStore'
import { filterGenerations } from "@backend/controller/filter.ts";
import { type FilterCriteria } from '@types/filter.types.ts'

export function useTheme() {
  const themeArray = useStore(themeArrayStore)
  const themeDetail = useStore(themeDetailStore)

  const loadGenerations = async (filterOption: FilterCriteria = "none") => {
    try {
      const generationsWithBanners = await filterGenerations(filterOption);
      const formatGenerationsWithBanners = generationsWithBanners.map((generation) => {
        const formatBanners = generation.banners.map((banner) => {
          let imageUrl = '';
          if (banner.image_file) {
            imageUrl = URL.createObjectURL(
              banner.image_file instanceof Blob
                ? banner.image_file
                : new Blob([banner.image_file], { type: "image/png" })
            );
          }
          return {
            id: banner.id,
            generation_id: banner.generation_id,
            title: banner.name,
            description: banner.description,
            idea_prompt: banner.idea_prompt,
            image_prompt: banner.image_prompt,
            pinned: banner.pinned,
            s3_url: imageUrl,
            score: parseInt(banner.score),
            hierarchy: 0,
            image_file: banner?.image_file
          }
        })
        return {
          id: generation.id,
          name: generation.theme,
          groups: [
            {
              id: 0,
              keywords: generation.keywords,
              isNew: false,
              ideas: formatBanners,
              themeName: generation.theme
            },
          ],
          isNew: generation.is_new,
        }
      })
      themeArrayStore.set(formatGenerationsWithBanners)
      return formatGenerationsWithBanners
    } catch (error) {
      console.error("Failed to load generations:", error);
    }
  }

  return { themeArray, loadGenerations, themeDetail }
}