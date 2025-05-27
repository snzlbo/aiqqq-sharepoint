import { useStore } from '@nanostores/react';
import { themeArrayStore, themeDetailStore } from '@store/themeStore';
import { filterGenerations } from '@backend/controller/filter.ts';
import { filterStatus } from '@store/store';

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

      const formattedGenerations = generationsWithBanners.map((generation) => {
        // Format the banners within a generation
        const formattedBanners = generation.banners.map((banner) => {
          const keywords = banner?.keywords?.length
            ? banner.keywords
            : generation.keywords;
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

        // Group banners by their sorted keyword lists
        const groups: Array<any> = (() => {
          if (formattedBanners.length === 0) {
            return [
              {
                id: 0,
                keywords: generation.keywords,
                isNew: false,
                ideas: [],
                themeName: generation.theme,
                created_date: generation.created_date,
              },
            ];
          }

          const groupMap: Record<string, typeof formattedBanners> = {};
          for (const banner of formattedBanners) {
            const key = banner.keywords.slice().sort().join(',');
            if (!groupMap[key]) groupMap[key] = [];
            groupMap[key].push(banner);
          }

          return Object.entries(groupMap)
            .map(([key, banners], idx) => {
              const oldestBanner = banners.reduce(
                (oldest, b) =>
                  !oldest || b.created_date > oldest.created_date ? b : oldest,
                undefined as (typeof banners)[0] | undefined
              );
              return {
                id: idx,
                keywords: banners[0].keywords.slice().sort(),
                isNew: false,
                ideas: banners,
                themeName: generation.theme,
                created_date:
                  oldestBanner?.created_date || generation.created_date,
              };
            })
            .sort(
              (a, b) =>
                new Date(b.created_date!).getTime() -
                new Date(a.created_date!).getTime()
            );
        })();

        // Combine with previous state if needed
        const oldTheme = themeArray.find((theme) => theme.id === generation.id);
        let bannerGroups = groups;

        // Only use for idea skeleton, loading animation
        if (oldTheme && createNewBanner) {
          const missingGroups = oldTheme.groups
            .filter((oldGroup) =>
              bannerGroups.every(
                (bg) => !oldGroup.keywords.every((k) => bg.keywords.includes(k))
              )
            )
            .map((oldGroup) => ({
              id: oldGroup.id,
              keywords: oldGroup.keywords,
              isNew: false,
              ideas: [],
              themeName: generation.theme,
              created_date: generation.created_date,
            }));

          bannerGroups = [...missingGroups, ...bannerGroups].map((group) => {
            const matchingOldGroup = oldTheme.groups.find((oldGroup) =>
              oldGroup.keywords.every((k) => group.keywords.includes(k))
            );
            if (matchingOldGroup) {
              const missingIdeasCount =
                matchingOldGroup.ideas.length - group.ideas.length;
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
          });
        }

        return {
          id: generation.id,
          name: generation.theme,
          groups: bannerGroups,
          isNew: false,
        };
      });

      themeArrayStore.set(formattedGenerations);
    } catch (error) {
      console.error('Failed to load generations:', error);
    }
  };

  return { themeArray, loadGenerations, themeDetail, getSampleIdeas };
}
