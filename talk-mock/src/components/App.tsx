import { useEffect } from 'react'
import {
    type StoresType,
    BackfaceScrollingDisabled,
    personaDetailOpened,
    bottomAppBarOpened,
    faqOpened,
    settingOpened,
} from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import AppBar from '@components/AppBar'
import BottomAppBar from '@components/BottomAppBar'
import PersonaGroup from '@components/PersonaGroup'
import PersonaDetail from '@components/PersonaDetail'
import { DummyPersonaGroupData } from '@data/persona.data'
import FaqModal from '@components/modals/FaqModal'
import SettingModal from '@components/modals/SettingModal'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'

const App = ({
    isBackfaceScrollingDisabled = false,
    isPersonaDetailOpened = false,
    isBottomAppBarOpened = true,
    isFaqOpened = false,
    isSettingOpened = false,
}: StoresType) => {
    /**
     * コンポーネントがマウントされた時、モックの初期状態を設定する。
     */
    let hasRunInitialEffect = false
    useEffect(() => {
        if (!hasRunInitialEffect) {
            hasRunInitialEffect = true
            BackfaceScrollingDisabled.set(isBackfaceScrollingDisabled)
            personaDetailOpened.set(isPersonaDetailOpened)
            bottomAppBarOpened.set(isBottomAppBarOpened)
            faqOpened.set(isFaqOpened)
            settingOpened.set(isSettingOpened)
        }
    }, [])

    /**
     * モーダル展開時などの背景スクロールの禁止／許可切り替え
     */
    useBackfaceScrolling(BackfaceScrollingDisabled)

    return (
        <div>
            <AppBar />
            <div className="grid gap-8 px-7 pt-4 pb-16">
                <div className="ListSettings">
                    <div className="flex gap-2">
                        <Btn size="sm" color="secondly" label="グループ絞込" />
                        <Btn size="sm" color="secondly" label="グループ並替" />
                    </div>
                    <Btn size="sm" color="secondly" label="ペルソナ複数選択" />
                </div>
                <main>
                    <div className="grid gap-16">
                        <PersonaGroup {...DummyPersonaGroupData[0]} />
                        <PersonaGroup {...DummyPersonaGroupData[1]} />
                    </div>
                </main>
            </div>
            <BottomAppBar />
            <PersonaDetail />
            <FaqModal />
            <SettingModal />
        </div>
    )
}

export default App
