import { useStore } from '@nanostores/react';
import { themeArrayStore, themeDetailStore } from '@store/themeStore';
import { filterGenerations } from '@backend/controller/filter.ts';
import { filterStatus } from '@store/store';
import type { IdeaType } from '@types/idea.types';

export function useTheme() {
  const themeArray = useStore(themeArrayStore);
  const themeDetail = useStore(themeDetailStore);
  const filterOption = useStore(filterStatus);

  const getSampleIdeas = (
    startingIndex = 0,
    genId = 0,
    ideaCount = 5,
    keywords: string[] = []
  ) => {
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
      keywords: keywords,
      isNew: true,
    }));
    return sampleIdeas;
  };

  const loadGenerations = async (createNewBanner: boolean = false) => {
    try {
      const themeArray = themeArrayStore.get();
      const generationsWithBanners = await filterGenerations(filterOption);

      const formatGenerationsWithBanners = generationsWithBanners.map(
        (generation) => {
          let formatBanners = generation.banners.map((banner) => {
            let keywords = generation.keywords;

            if (banner?.keywords && banner.keywords.length > 0) {
              keywords = banner?.keywords;
            }
            return {
              id: banner.id,
              generation_id: banner.generation_id,
              title: banner.name,
              description: banner.description,
              idea_prompt: banner.idea_prompt,
              image_prompt: banner.image_prompt,
              pinned: banner.pinned,
              s3_url: banner?.s3_url || '',
              score: parseInt(banner.score),
              hierarchy: banner.hierarchy,
              image_file: banner?.image_file,
              created_date: banner?.created_date,
              is_generating: false,
              keywords,
            };
          });

          function groupByKeywordList(banners: IdeaType[], themeName: string) {
            const groupMap: Record<string, IdeaType[]> = {};

            for (const banner of banners) {
              const key = banner.keywords.slice().sort().join(',');
              if (!groupMap[key]) {
                groupMap[key] = [];
              }
              groupMap[key].push(banner);
            }

            const groups = Object.entries(groupMap)
              .map(([key, banners], index) => {
                const oldestBanner = banners.reduce(
                  (oldest, banner) =>
                    !oldest || banner.created_date > oldest.created_date
                      ? banner
                      : oldest,
                  undefined as IdeaType | undefined
                );

                return {
                  id: index,
                  keywords: banners[0].keywords.slice().sort(),
                  isNew: false,
                  ideas: banners,
                  themeName: themeName,
                  created_date:
                    oldestBanner?.created_date || generation.created_date,
                };
              })
              .sort((a, b) => {
                return (
                  new Date(b.created_date!).getTime() -
                  new Date(a.created_date!).getTime()
                );
              });

            return groups;
          }

          const oldTheme = themeArray.find((theme) => {
            return theme.id === generation.id;
          });

          let bannerGroups = [
            {
              id: 0,
              keywords: generation.keywords,
              isNew: false,
              ideas: [] as IdeaType[],
              themeName: generation.theme,
              created_date: generation.created_date,
            },
          ];
          if (formatBanners.length > 0) {
            bannerGroups = groupByKeywordList(formatBanners, generation.theme);
          }

          if (oldTheme && createNewBanner) {
            const newBannerGroups = oldTheme.groups
              .filter((oldGroup) =>
                bannerGroups.every(
                  (bg) =>
                    !oldGroup.keywords.every((keyword) =>
                      bg.keywords.includes(keyword)
                    )
                )
              )
              .map((oldGroup) => ({
                id: oldGroup.id,
                keywords: oldGroup.keywords,
                isNew: false,
                ideas: [] as IdeaType[],
                themeName: generation.theme,
                created_date: generation.created_date,
              }));
            // console.log("newBannerGroups: ", newBannerGroups)

            bannerGroups = [...newBannerGroups, ...bannerGroups].map(
              (group) => {
                const matchedOldGroup = oldTheme.groups.find((oldGroup) =>
                  oldGroup.keywords.every((keyword) =>
                    group.keywords.includes(keyword)
                  )
                );

                if (matchedOldGroup) {
                  const missingIdeasCount =
                    matchedOldGroup.ideas.length - group.ideas.length;
                  
                  // console.log("keyword: ", group.keywords)
                  // console.log("group.ideas: ", group.ideas)
                  // console.log("matchedOldGroup.ideas: ", matchedOldGroup.ideas)
                  // console.log("missingIdeasCount: ", missingIdeasCount)

                  if (missingIdeasCount > 4) {
                    const lastIdeaId = group.ideas[group.ideas.length - 1]?.id;
                    const notLoadedIdeas = getSampleIdeas(
                      lastIdeaId,
                      oldTheme.id,
                      missingIdeasCount,
                      group.keywords
                    );
                    return {
                      ...group,
                      ideas: [...notLoadedIdeas, ...group.ideas],
                    };
                  }
                }
                return group;
              }
            );
          }

          return {
            id: generation.id,
            name: generation.theme,
            groups: bannerGroups,
            isNew: false,
          };
        }
      );
      // console.log('Format generations: ', formatGenerationsWithBanners);
      themeArrayStore.set(formatGenerationsWithBanners);
      return formatGenerationsWithBanners;
    } catch (error) {
      console.error('Failed to load generations:', error);
    }
  };

  return { themeArray, loadGenerations, themeDetail, getSampleIdeas };
}
