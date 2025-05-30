import React, { useEffect, useRef, useState } from 'react'
import {
    BackfaceScrollingDisabled,
    currentIdeaGroupId,
    currentIdeaThemeId,
    faqOpened,
    homeOpened,
    homePositionShift,
    ideaDetailGroupOpened,
    language,
    onboardingOpened,
    settingOpened,
    showOptionalOnboarding,
    type StoresType,
} from '@store/store.ts'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { useStore } from '@nanostores/react'
import { Themes, ThemesEn } from '@data/theme.data.ts'
import {
    type IdeaGroupType,
    type IdeaThemeType,
    type IdeaType,
} from '../types/idea.types.ts'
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
import {
    getCurrentTheme,
    getCurrentGroup,
} from '../hooks/useGetCurrentObjects.ts'
import { useSortThemes } from '../hooks/useSortThemes.ts'
import { useSortGroups } from '../hooks/useSortGroups.ts'
import { Trans, useTranslation } from 'react-i18next'
import '../i18n/config.ts'

gsap.registerPlugin(ScrollToPlugin)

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
        const originalDummyIdeas =
            languageState === 'ja' ? AdditionalIdeas : AdditionalIdeasEn

        // 追加するダミーのアイデアの定義（生成前）
        const beforeGenerateDummyIdeas = originalDummyIdeas.map(
            (idea, index) => ({
                ...idea,
                id: Date.now() + index, // モック用の仮のid設定
                hierarchy: -1, // スケルトンスクリーンは先頭に配置する
                isNew: true, // isNew を true にするとスケルトンスクリーン表示
            })
        )

        // 追加するダミーのアイデアの定義（生成後）
        const generatedDummyIdeas = beforeGenerateDummyIdeas.map((idea) => ({
            ...idea,
            hierarchy: 3, // 画像なし、ブックマークしていない状態
            isNew: false,
        }))

        // 新規追加または更新するグループ
        const newGroup: IdeaGroupType = {
            id: 0,
            keywords: keywords,
            isNew: true,
            ideas: beforeGenerateDummyIdeas,
        }

        // 新規追加または更新するテーマ
        const newTheme: IdeaThemeType = {
            id: themeArray.length + 1,
            name: theme,
            groups: [newGroup],
            isNew: true,
        }

        // 同名のテーマがあるかチェック
        const sameNameTheme = themeArray.find(
            (existTheme) => existTheme.name === theme
        )

        // 同じキーワードのグループがあるかチェック
        const sameKeywordsGroup = sameNameTheme?.groups.find(
            (existGroup) =>
                existGroup.keywords.toString() === keywords.toString()
        )

        /**
         * 共通動作
         */
        // ページ先頭にスクロール
        if (themeRef.current) handleScrollTo(themeRef.current)

        /**
         * 一致するテーマが存在し、一致するグループは存在しない場合
         */
        if (sameNameTheme && !sameKeywordsGroup) {
            newGroup.id = sameNameTheme.groups.length + 1
            newTheme.id = sameNameTheme.id
            newTheme.groups = [newGroup, ...sameNameTheme.groups]
            newTheme.isNew = false

            // themeArray を更新してスケルトンスクリーンを出す
            updateThemeArray(newTheme)

            // 仮想のロード時間
            setTimeout(() => {
                newGroup.ideas = generatedDummyIdeas
                updateIdeas(newTheme.id, newGroup.id, generatedDummyIdeas)
            }, 3000)
            return
        }

        /**
         * 一致するテーマが存在し、かつ一致するグループも存在する場合
         */
        if (sameNameTheme && sameKeywordsGroup) {
            newGroup.id = sameKeywordsGroup.id
            newGroup.isNew = false
            newGroup.ideas = [
                ...beforeGenerateDummyIdeas,
                ...sameKeywordsGroup.ideas,
            ]
            newTheme.id = sameNameTheme.id
            newTheme.groups = sameNameTheme.groups.map((existGroup) =>
                existGroup.id === sameKeywordsGroup.id ? newGroup : existGroup
            )
            newTheme.groups = useSortGroups(newTheme.groups, newGroup.id) // 更新されたグループを先頭にソート
            newTheme.isNew = false

            // themeArray を更新してスケルトンスクリーンを出す
            updateThemeArray(newTheme)

            // 仮想のロード時間
            setTimeout(() => {
                // 新規のアイデアは hierarchy:3 のグループの先頭に並べたいため、orderの値が最低になるように指定する。
                const hierarchy3Ideas = sameKeywordsGroup.ideas.filter(
                    (idea) => idea.hierarchy === 3
                )
                const minOrder = hierarchy3Ideas.reduce(
                    (acc, idea) => Math.min(acc, idea.order ?? 0),
                    Infinity
                )
                const newOrder = minOrder === Infinity ? 0 : minOrder - 1
                const newOrderedDummyIdeas: IdeaType[] =
                    generatedDummyIdeas.map((idea) => ({
                        ...idea,
                        order: newOrder,
                    }))

                updateIdeas(
                    newTheme.id,
                    newGroup.id,
                    newOrderedDummyIdeas,
                    true
                )
            }, 3000)
            return
        }

        /**
         * 一致するテーマがない場合
         */
        setThemeArray((prev) => [newTheme, ...prev])

        // 仮想のロード時間
        setTimeout(() => {
            updateIdeas(newTheme.id, newGroup.id, generatedDummyIdeas)
        }, 3000)

        function updateThemeArray(newTheme: IdeaThemeType) {
            setThemeArray((prev) => {
                const newThemeArray = prev.map((theme) =>
                    theme.id === newTheme.id ? newTheme : theme
                )
                // 更新されたテーマを先頭にソート
                return useSortThemes(newThemeArray, newTheme.id)
            })
        }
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
    const updateIdeas = (
        theme_id: number,
        group_id: number,
        ideas: IdeaType[],
        addIdeas: boolean = false
    ) => {
        setThemeArray((prev) => {
            // theme_id から更新対象のアイデアを含むテーマを取得
            const newTheme = getCurrentTheme(prev, theme_id)
            if (!newTheme) return prev

            // group_id から更新対象のアイデアを含むのグループを取得し、ideas を更新
            const newGroup = getCurrentGroup(prev, theme_id, group_id)
            if (!newGroup) return prev

            // ideas に含まれるアイデアと id が 一致する idea を更新
            const updateIdeas = newGroup.ideas.map((idea) => {
                const newIdea = ideas.find((newIdea) => newIdea.id === idea.id)
                return idea.id === newIdea?.id ? newIdea : idea
            })

            newTheme.groups = newTheme.groups.map((group) =>
                group.id === group_id
                    ? { ...group, ideas: addIdeas ? updateIdeas : ideas }
                    : group
            )
            return prev.map((theme) =>
                theme.id === theme_id ? newTheme : theme
            )
        })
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
                <Generator onGenerate={handleGenerate} />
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
