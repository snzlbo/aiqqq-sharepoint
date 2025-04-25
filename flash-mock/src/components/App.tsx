import React, { useEffect, useRef, useState } from 'react'
import {
    type StoresType,
    BackfaceScrollingDisabled,
    ideaDetailGroupOpened,
    faqOpened,
    settingOpened,
    onboardingOpened,
    showOptionalOnboarding,
    language,
} from '@store/store.ts'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import { homeOpened, homePositionShift } from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { Themes, ThemesEn } from '@data/theme.data.ts'
import { type IdeaThemeType, type IdeaType } from '../types/idea.types.ts'
import AppBar from '@components/AppBar'
import FaqScreen from '@components/FaqScreen'
import SettingScreen from '@components/SettingScreen'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'
import Generator from '@components/Generator'
import ListSettings from '@components/ListSettings'
import IdeaTheme from '@components/IdeaTheme'
import { AdditionalIdeas, AdditionalIdeasEn } from '@data/idea.data.ts'
import IdeaDetailGroup from '@components/IdeaDetailGroup.tsx'
import Onboarding from '@components/Onboarding'
import DummyImage from '@assets/images/placeholder/image1.webp'
import { Trans, useTranslation } from 'react-i18next'
import '../i18n/config.ts'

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
    const [themeArray, setThemeArray] = useState(Themes)
    const homeOpenedStore = useStore(homeOpened)
    const homePositionShiftStore = useStore(homePositionShift)
    const ideaDetailGroupOpenedStore = useStore(ideaDetailGroupOpened)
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
            onboardingOpened.set(isOnboardingOpened)
            showOptionalOnboarding.set(isShowOptionalOnboarding)
            language.set(languageState)
            i18n.changeLanguage(languageState)

            if (languageState === 'en') {
                setThemeArray(ThemesEn)
            }
        }
    }, [])

    /**
     * モーダル展開時などの背景スクロールの禁止／許可切り替え
     */
    useBackfaceScrolling(BackfaceScrollingDisabled)

    /**
     * テーマを生成
     */
    const handleGenerate = (theme: string, keywords: string[]) => {
        const newTheme: IdeaThemeType = {
            id: themeArray.length + 1,
            name: theme,
            groups: [
                {
                    id: 0,
                    keywords: keywords,
                    isNew: true,
                    ideas:
                        languageState === 'ja'
                            ? AdditionalIdeas
                            : AdditionalIdeasEn,
                },
            ],
            isNew: true,
        }
        setThemeArray((prev) => [newTheme, ...prev])
    }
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

    /**
     * Ideaの更新
     */
    const updateIdeas = (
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

        setThemeArray(newThemeArray)
    }

    /**
     * Ideaの画像生成
     */
    const onGenerateImage = (
        idea: IdeaType,
        setIsShowImageAnimating: (isShowImageAnimating: boolean) => void
    ) => {
        //
        if (idea.onStartGenerate) {
            idea.onStartGenerate(idea.id, true)
        }

        //仮想のロード時間。
        setTimeout(() => {
            if (ideaDetailGroupOpened.get()) {
                // IdeaDetailGroup が マウントされている場合は画像切り替えのアニメーションを実行
                setIsShowImageAnimating(true)
            } else {
                // IdeaDetailGroup が既にアンマウントされているなら、そのまま更新する
                onShowImage(idea)
            }
        }, 3000)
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
        if (isNoContent && themeArray.length !== 0) setThemeArray([])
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
                    onScrollTop={handleScrollTop}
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
