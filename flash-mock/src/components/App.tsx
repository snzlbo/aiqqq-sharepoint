import { useEffect, useRef, useState } from 'react'
import {
    type StoresType,
    BackfaceScrollingDisabled,
    ideaDetailGroupOpened,
    faqOpened,
    settingOpened,
    filterStatus,
    onboardingOpened,
    showOptionalOnboarding,
    language,
    additionalKeywordsInput,
} from '@store/store.ts'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)

import { homeOpened, homePositionShift } from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { type IdeaThemeType, type IdeaType } from '../types/idea.types.ts'
import AppBar from '@components/AppBar'
import FaqScreen from '@components/FaqScreen'
import SettingScreen from '@components/SettingScreen'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'
import Generator from '@components/Generator'
import ListSettings from '@components/ListSettings'
import IdeaTheme from '@components/IdeaTheme'
import {
  insertSearchHistory
} from "@backend/database/searchHistory.ts";
import { generateIdeas, startGenerateIdeas } from "@backend/controller/generateIdeas.ts";
import IdeaDetailGroup from '@components/IdeaDetailGroup.tsx'
import Onboarding from '@components/Onboarding'
import DummyImage from '@assets/images/placeholder/image1.webp'
import { useTheme } from '@hooks/useTheme'
import { themeArrayStore } from '@store/themeStore'
import { AdditionalIdeas } from '@data/idea.data.ts'
import { generateSameIdeas, startGenerateSameIdeas } from '@backend/controller/generateSameIdeas.ts'
import { Trans, useTranslation } from 'react-i18next'
import '../i18n/config.ts'
import { getLastPromptTemplate } from '@backend/database/prompt.ts'
import { generateImage } from "@backend/controller/generateImage.ts";
import { findDuplicatedGenerations } from '@backend/database/generation.ts'

const App = ({
    isBackfaceScrollingDisabled = false,
    isAppBarScrolled = false,
    isHomeOpened = false,
    isIdeaDetailGroupOpened = false,
    isFaqOpened = false,
    isSettingOpened = false,
    isOnboardingOpened = false,
    isShowOptionalOnboarding = true,
    languageState = 'ja',
    isNoContent = false, //モックでコンテンツなしの状態を確認するためのみ使用します
}: StoresType) => {
    const { t, i18n } = useTranslation()
    let hasRunInitialEffect = false
    const themeRef = useRef(null)

    const homeOpenedStore = useStore(homeOpened)
    const homePositionShiftStore = useStore(homePositionShift)
    const ideaDetailGroupOpenedStore = useStore(ideaDetailGroupOpened)

    const [isProcessing, setIsProcessing] = useState(false);

    const isFilterState = useStore(filterStatus);
    const languageStore = useStore(language)

    const { themeArray, loadGenerations, getSampleIdeas } = useTheme()

    const isOnboardingOpenedStore = useStore(onboardingOpened)

    /**
     * コンポーネントがマウントされた時、モックの初期状態を設定する。
     */
    
    useEffect(() => {
        if (!hasRunInitialEffect) {
            hasRunInitialEffect = true
            BackfaceScrollingDisabled.set(isBackfaceScrollingDisabled)
            homeOpened.set(isHomeOpened)
            ideaDetailGroupOpened.set(isIdeaDetailGroupOpened)
            faqOpened.set(isFaqOpened)
            settingOpened.set(isSettingOpened)
            loadGenerations();
            onboardingOpened.set(isOnboardingOpened)
            showOptionalOnboarding.set(isShowOptionalOnboarding)

        }
    }, [])

    useEffect(() => {
        getLastPromptTemplate().then(settings => {
            if (languageStore !== settings.language) {
                language.set(settings.language)
                i18n.changeLanguage(settings.language)
                additionalKeywordsInput.set([]);
            }
        });;
    }, []);
    
    useEffect(() => {
        if (isFilterState) {
            loadGenerations();
        }
    }, [isFilterState])

    
    useEffect(() => {
        const onboardingHiddenNextTime = localStorage.getItem('onboardingHiddenNextTime');
        if (onboardingHiddenNextTime === '1') {
            showOptionalOnboarding.set(false)
        } else {
            showOptionalOnboarding.set(true)
        }
        onboardingOpened.set(true);
    }, []);
    /**
     * モーダル展開時などの背景スクロールの禁止／許可切り替え
     */
    useBackfaceScrolling(BackfaceScrollingDisabled)

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        if (isProcessing) {
            e.preventDefault();
            e.returnValue = 'You have an ongoing process. Are you sure you want to leave?';
            return e.returnValue;
        }
        };

        if (isProcessing) {
            window.addEventListener('beforeunload', handleBeforeUnload);
        } else {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        }

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [isProcessing]);

    async function handleGenerateSameIdeas(selectedKeywords: string[], cloneIdeaIdState: number) {
        if (!cloneIdeaIdState) {
            return
        }
        const generation = await generateSameIdeas(cloneIdeaIdState)
        // const themeArray = await loadGenerations()
        if (!themeArray) {
            return
        }
        const updatedThemeArray: IdeaThemeType[] = themeArray.map(theme => {
            if (theme.id === cloneIdeaIdState) {
                let groups = theme.groups

                const sameKeyword = groups.filter((group) => {
                    return selectedKeywords.length === group.keywords.length && selectedKeywords.every(keyword => group.keywords.includes(keyword))
                })

                if (sameKeyword.length > 0) {
                    // Same keywords
                    groups = groups.map((group) => {
                        if (selectedKeywords.length === group.keywords.length) {
                            const allMatch = selectedKeywords.every(keyword => group.keywords.includes(keyword));
                            if (allMatch) {
                                const oldestBanner = group.ideas.reduce(
                                    (oldest, banner) =>
                                        (!oldest || banner.id > oldest.id) ? banner : oldest,
                                    undefined as IdeaType | undefined
                                );
                                const sampleIdeas = getSampleIdeas(oldestBanner?.id, cloneIdeaIdState, 5, selectedKeywords)
                                return {
                                    ...group,
                                    isNew: true,
                                    ideas: [...sampleIdeas, ...group.ideas]
                                }
                            }
                        }
                        return {
                            ...group
                        }
                    })
                } else {
                    // Not same keywords
                    const sampleIdeas = getSampleIdeas(10000, cloneIdeaIdState, 5, selectedKeywords)
                    const newUpdatedGroup = {
                        id: 10000,
                        keywords: selectedKeywords,
                        isNew: true,
                        ideas: sampleIdeas,
                        themeName: "",
                        created_date: ""
                    }
                    groups = [newUpdatedGroup, ...groups]
                }

                groups = groups.sort((a, b) => {
                    return (b.isNew === true ? 1 : 0) - (a.isNew === true ? 1 : 0);
                });
                return {
                    ...theme, 
                    groups,
                    isNew: true
                }
            }
            return theme
        })
        // console.log("updatedThemeArray: ", updatedThemeArray)
        themeArrayStore.set(updatedThemeArray)
        if (themeRef.current) handleScrollTo(themeRef.current)
        await loadGenerations(true);
        await startGenerateSameIdeas(generation, selectedKeywords)
    }
    
    /**
     * テーマを生成
     */
    const handleGenerate = async (theme: string, keywords: string[]) => {
        if (!theme.trim()) {
            console.log("Theme is required");
            return;
        }
        const sameNameTheme = await findDuplicatedGenerations(theme, keywords)
        setIsProcessing(true)
        try {
            if (sameNameTheme.length > 0) {
                await handleGenerateSameIdeas(keywords, sameNameTheme[0].id)
            } else {
                const genId = await generateIdeas({
                    theme,
                    keywords
                });

                const sampleIdeas = getSampleIdeas(10000, genId, 5, keywords)
                const newTheme: IdeaThemeType = {
                    id: genId,
                    name: theme,
                    groups: [
                        {
                            id: 10000,
                            keywords: keywords,
                            isNew: true,
                            ideas: sampleIdeas,
                            themeName: theme,
                        },
                    ],
                    isNew: true,
                }
                themeArrayStore.set([newTheme, ...themeArray])
                
                if (themeRef.current) handleScrollTo(themeRef.current)

                await loadGenerations(true);
                await startGenerateIdeas({
                    theme,
                    keywords
                }, genId);
            }
            
            await insertSearchHistory({ search_query: theme });
            await loadGenerations(true);
        } catch (error) {}
        setIsProcessing(false)
    }

    const handleScrollTo = (
        dist: HTMLElement | HTMLDivElement | HTMLUListElement | string
    ) => {
        gsap.to(window, {
            duration: 0.9,
            ease: 'power2.out',
            scrollTo: {
                y: dist,
                offsetY: 104,
            },
        })
    }

    /**
     * Ideaの更新
     */

    const updateIdeas = async (
        theme_id: number,
        group_id: number,
        ideas: IdeaType[]
    ) => {
        // theme_id から更新対象のアイデアを含むテーマを取得
        const newTheme = themeArray.find((theme) => theme.id === theme_id)
        if (!newTheme) return

        // group_id から更新対象のアイデアを含むのグループを取得し、ideas を更新
        const newGroup = newTheme.groups.map((group) =>
            group.id === group_id ? { ...group, ideas: ideas } : group
        )
        if (!newGroup) return

        // themeArray を更新
        newTheme.groups = newGroup
        const newThemeArray = themeArray.map((theme) =>
            theme.id === theme_id ? newTheme : theme
        )
        themeArrayStore.set(newThemeArray)
    }

    /**
     * Ideaの画像生成
     */
    const onGenerateImage = async (
        idea: IdeaType,
        setIsShowImageAnimating: (isShowImageAnimating: boolean) => void
    ) => {
        try {
            if (idea.onStartGenerate) {
                idea.onStartGenerate(idea.id, true)
            }
            await generateImage(idea.id);
            await loadGenerations();
        } catch (error) {}
        setIsShowImageAnimating(false)
    }
    const onShowImage = (idea: IdeaType) => {
        if (idea.onUpdate) {
            idea.onUpdate(idea.id, idea.pinned, DummyImage.src)
        }
    }

    /**
     * モック用 コンテンツなしの状態の画面を確認するために
     */
    useEffect(() => {
        if (isNoContent && themeArray.length !== 0) {
            themeArrayStore.set([])
        }
    }, [])

    return (
        <div>
            <div
                className={`Home ${homeOpenedStore ? 'open' : 'close'}`}
                style={{ top: `${-homePositionShiftStore}px` }}
            >
                <AppBar />
                <Generator
                    onGenerate={handleGenerate}
                />
                <main className="grid gap-6 px-7 pt-6 pb-20">
                    <ListSettings />
                    <div ref={themeRef} className="grid gap-16">
                        {themeArray.map((theme) => (
                            <IdeaTheme
                                key={theme.id}
                                {...theme}
                                updateIdeas={updateIdeas}
                            />
                        ))}
                    </div>
                    {themeArray.length === 0 && (
                        <div className="no-content">
                            <Trans i18nKey={'idea.noContent.text'} />
                        </div>
                    )}
                </main>
            </div>
            {ideaDetailGroupOpenedStore && (
                <IdeaDetailGroup
                    themeArray={themeArray}
                    updateIdeas={updateIdeas}
                    onGenerateImage={onGenerateImage}
                    onShowImage={onShowImage}
                />
            )}
            <FaqScreen />
            <SettingScreen />
            {isOnboardingOpenedStore && <Onboarding />}
        </div>
    )
}

export default App