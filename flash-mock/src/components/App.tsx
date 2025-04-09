import { useEffect, useRef, useState } from 'react'
import {
    type StoresType,
    BackfaceScrollingDisabled,
    faqOpened,
    settingOpened,
} from '@store/store.ts'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import { type IdeaThemeType, type IdeaType } from '../types/idea.types.ts'
import AppBar from '@components/AppBar'
import FaqModal from '@components/modals/FaqModal'
import SettingModal from '@components/modals/SettingModal'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'
import Generator from '@components/Generator'
import ListSettings from '@components/ListSettings'
import IdeaTheme from '@components/IdeaTheme'

import {
  insertSearchHistory
} from "@backend/database/searchHistory.ts";

import { generateIdeas } from "@backend/controller/generateIdeas.ts";
import { filterGenerations } from "@backend/controller/filter.ts";

const App = ({
    isBackfaceScrollingDisabled = false,
    isAppBarScrolled = false,
    isFaqOpened = false,
    isSettingOpened = false,
}: StoresType) => {
    let hasRunInitialEffect = false
    const themeRef = useRef(null)
    const [themeArray, setThemeArray] = useState<IdeaThemeType[]>([])
    /**
     * コンポーネントがマウントされた時、モックの初期状態を設定する。
     */
    useEffect(() => {
        if (!hasRunInitialEffect) {
            hasRunInitialEffect = true
            BackfaceScrollingDisabled.set(isBackfaceScrollingDisabled)
            faqOpened.set(isFaqOpened)
            settingOpened.set(isSettingOpened)
            loadGenerations();
        }
    }, [])

    /**
     * モーダル展開時などの背景スクロールの禁止／許可切り替え
     */
    useBackfaceScrolling(BackfaceScrollingDisabled)

    /**
     * テーマを生成
     */
    const handleGenerate = async (theme: string, keywords: string[]) => {
        if (!theme.trim()) {
            console.log("Theme is required");
            return;
        }

        await insertSearchHistory({ search_query: theme });

        await generateIdeas({
            theme,
            keywords
        });
        
        await loadGenerations();
    }

     const loadGenerations = async () => {
        try {
            const generationsWithBanners = await filterGenerations("all");
            console.log(generationsWithBanners)
            const formatGenerationsWithBanners: IdeaThemeType[] = generationsWithBanners.map((generation) => {
                const formatBanners: IdeaType[] = generation.banners.map((banner) => {
                    let imageUrl = '';
                    if (banner.image_file) {
                        imageUrl =  URL.createObjectURL(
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
                const  ideaTheme : IdeaThemeType = {
                    id: generation.id,
                    name: generation.theme,
                    groups: [
                        {
                            id: 0,
                            keywords: generation.keywords,
                            isNew: false,
                            ideas: formatBanners,
                        },
                    ],
                    isNew: false,
                }
                return ideaTheme
            })
            console.log("formatGenerationsWithBanners: ", formatGenerationsWithBanners)
            setThemeArray(formatGenerationsWithBanners)
        } catch (error) {
            console.error("Failed to load generations:", error);
        } finally {
        }
    };

    const handleScrollTop = () => {
        //テーマを生成したらページ冒頭へスクロール
        if (themeRef.current) {
            gsap.to(window, {
                duration: 0.9,
                ease: 'power2.out',
                scrollTo: {
                    y: themeRef.current,
                    offsetY: 80,
                },
            })
        }
    }

    return (
        <div>
            <AppBar />
            <Generator
                onGenerate={handleGenerate}
                onScrollTop={handleScrollTop}
            />
            <main className="grid gap-6 px-7 pt-6 pb-20">
                <ListSettings />
                <div ref={themeRef} className="grid gap-16">
                    {themeArray.map((theme) => (
                        <IdeaTheme key={theme.id} {...theme} />
                    ))}
                </div>
            </main>
            <FaqModal />
            <SettingModal />
        </div>
    )
}

export default App
