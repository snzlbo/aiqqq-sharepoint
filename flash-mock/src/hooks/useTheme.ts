import { useStore } from '@nanostores/react'
import { themeArrayStore, themeDetailStore } from '@store/themeStore'
import { filterGenerations } from "@backend/controller/filter.ts";
import { filterStatus } from '@store/store';
import type { IdeaType } from '@types/idea.types';

export function useTheme() {
  const themeArray = useStore(themeArrayStore)
  const themeDetail = useStore(themeDetailStore)
  const filterOption = useStore(filterStatus)

  const loadGenerations = async () => {
    try {
      const generationsWithBanners = await filterGenerations(filterOption);
      const formatGenerationsWithBanners = generationsWithBanners.map((generation) => {
        const formatBanners = generation.banners.map((banner) => {
          let keywords = generation.keywords

          if (banner?.keywords && banner.keywords.length > 0) {
            keywords = banner?.keywords
          }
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
            is_generating: false,
            keywords
          }
        })

        function groupByKeywordList(banners: IdeaType[], themeName: string) {
          const groupMap: Record<string, IdeaType[]> = {};

          for (const banner of banners) {
            const key = banner.keywords.slice().sort().join(',');
            if (!groupMap[key]) {
              groupMap[key] = [];
            }
            groupMap[key].push(banner);
          }

          const groups = Object.entries(groupMap).map(([key, banners], index) => {
            const oldestBanner = banners.reduce(
              (oldest, banner) =>
                (!oldest || banner.created_date > oldest.created_date) ? banner : oldest,
              undefined as IdeaType | undefined
            );
              
            return {
              id: index,
              keywords: banners[0].keywords.slice().sort(),
              isNew: false,
              ideas: banners,
              themeName: themeName,
              created_date: oldestBanner?.created_date
            }

          }).sort((a, b) => {
            return new Date(b.created_date!).getTime() - new Date(a.created_date!).getTime();
          })

          return groups
        }
        const bannerGroups = groupByKeywordList(formatBanners, generation.theme)
        return {
          id: generation.id,
          name: generation.theme,
          groups: bannerGroups,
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