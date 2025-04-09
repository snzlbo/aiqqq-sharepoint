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
import { Themes } from '@data/theme.data.ts'
import { type IdeaThemeType } from '../types/idea.types.ts'
import AppBar from '@components/AppBar'
import FaqModal from '@components/modals/FaqModal'
import SettingModal from '@components/modals/SettingModal'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'
import Generator from '@components/Generator'
import ListSettings from '@components/ListSettings'
import IdeaTheme from '@components/IdeaTheme'
import { AdditionalIdeas } from '@data/idea.data.ts'

const App = ({
    isBackfaceScrollingDisabled = false,
    isAppBarScrolled = false,
    isFaqOpened = false,
    isSettingOpened = false,
}: StoresType) => {
    let hasRunInitialEffect = false
    const themeRef = useRef(null)
    const [themeArray, setThemeArray] = useState(Themes)

    /**
     * コンポーネントがマウントされた時、モックの初期状態を設定する。
     */
    useEffect(() => {
        if (!hasRunInitialEffect) {
            hasRunInitialEffect = true
            BackfaceScrollingDisabled.set(isBackfaceScrollingDisabled)
            faqOpened.set(isFaqOpened)
            settingOpened.set(isSettingOpened)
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
                    ideas: AdditionalIdeas,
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
