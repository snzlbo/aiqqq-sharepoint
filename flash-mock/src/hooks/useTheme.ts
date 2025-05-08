import { useStore } from '@nanostores/react'
import { themeArrayStore, themeDetailStore } from '@store/themeStore'
import { filterGenerations } from "@backend/controller/filter.ts";
import { filterStatus } from '@store/store';

export function useTheme() {
  const themeArray = useStore(themeArrayStore)
  const themeDetail = useStore(themeDetailStore)
  const filterOption = useStore(filterStatus)

  const loadGenerations = async () => {
    try {
      const generationsWithBanners = await filterGenerations(filterOption);
      const formatGenerationsWithBanners = generationsWithBanners.map((generation) => {
        const formatBanners = generation.banners.map((banner) => {
          return {
            id: banner.id,
            generation_id: banner.generation_id,
            title: banner.name,
            description: banner.description,
            idea_prompt: banner.idea_prompt,
            image_prompt: banner.image_prompt,
            pinned: banner.pinned,
            s3_url: banner?.s3_url || "",
            score: parseInt(banner.score),
            hierarchy: banner.hierarchy,
            image_file: banner?.image_file,
            created_date: banner?.created_date,
            is_generating: false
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