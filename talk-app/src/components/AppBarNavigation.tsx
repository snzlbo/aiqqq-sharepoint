import QuestionShape from 'package/mock-components/shapes/QuestionShape.tsx'
import SettingShape from 'package/mock-components/shapes/SettingShape.tsx'
import {
    BackfaceScrollingDisabled,
    faqOpened,
    settingOpened,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'

const AppBarNavigation = () => {
    const isFaqOpened = useStore(faqOpened)
    const isSettingOpened = useStore(settingOpened)
    const faqOpen = () => {
        faqOpened.set(!isFaqOpened)
        BackfaceScrollingDisabled.set(true)
    }

    const settingOpen = () => {
        settingOpened.set(!isSettingOpened)
        BackfaceScrollingDisabled.set(true)
    }

    return (
        <div className={'flex'}>
            <button onClick={faqOpen} className={'btn flex-1'}>
                <QuestionShape />
            </button>
            <button onClick={settingOpen} className={'btn flex-1'}>
                <SettingShape />
            </button>
        </div>
    )
}

export default AppBarNavigation
