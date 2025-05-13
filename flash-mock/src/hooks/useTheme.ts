import { useStore } from '@nanostores/react'
import { themeArrayStore, themeDetailStore } from '@store/themeStore'
import { filterGenerations } from "@backend/controller/filter.ts";
import { filterStatus } from '@store/store';
import type { IdeaType } from '@types/idea.types';

export function useTheme() {
  const themeArray = useStore(themeArrayStore)
  const themeDetail = useStore(themeDetailStore)
  const filterOption = useStore(filterStatus)

  const getSampleIdeas = (startingIndex = 0, genId = 0, ideaCount = 5) => {
    const sampleIdeas = Array.from({ length: ideaCount }, (_, index) => ({ 
        id: index + startingIndex + 1,
        generation_id: genId,
        title: '',
        description: '',
        idea_prompt: '',
        image_prompt: '',
        pinned: false,
        s3_url: '',
        hierarchy: 3,
        score: 0,
        loaded: false,
        created_date: '',
        keywords: [],
        isNew: true
    }));
    return sampleIdeas
  }

  const loadGenerations = async () => {
    try {
      const themeArray = themeArrayStore.get()
      console.log("themeArray: ", themeArray)
      const generationsWithBanners = await filterGenerations(filterOption);
      console.log("generationsWithBanners: ", generationsWithBanners)
      if (themeArray.length > generationsWithBanners.length) {
      }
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

          const oldTheme = themeArray.find((theme) => {
            return theme.id === generation.id
          })

          const groups = Object.entries(groupMap).map(([key, banners], index) => {
            const oldestBanner = banners.reduce(
              (oldest, banner) =>
                (!oldest || banner.created_date > oldest.created_date) ? banner : oldest,
              undefined as IdeaType | undefined
            );

            let notLoadedBanners: IdeaType[] = []

            if (oldTheme) {
              const oldGroups = oldTheme.groups.find((group) => {
                return group.id === index
              })
              const oldGroupsL = oldGroups?.ideas.length || 0
              const diffBanner = oldGroupsL - banners.length

              if (diffBanner > 0) {
                const oldestBannerId = banners.reduce(
                    (oldest, banner) =>
                        (!oldest || banner.id > oldest.id) ? banner : oldest,
                    undefined as IdeaType | undefined
                );
                notLoadedBanners = getSampleIdeas(oldestBannerId?.id, oldestBannerId?.generation_id, diffBanner)
              }
            }
            return {
              id: index,
              keywords: banners[0].keywords.slice().sort(),
              isNew: false,
              ideas: [...notLoadedBanners, ...banners],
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

  return { themeArray, loadGenerations, themeDetail, getSampleIdeas }
}