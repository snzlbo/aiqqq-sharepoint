import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import { homePositionShift, settingOpened, faqOpened } from '@store/store.ts'
import React, { useRef } from 'react'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'

const faqScreen = () => {
    const faqRef = useRef<HTMLDivElement>(null)
    const isFaqOpened = useStore(faqOpened)

    const onBeforeClose = () => {
        useCrossFadeOutSetting(faqRef, homePositionShift)
        settingOpened.set(true)
    }

    const onClose = () => {
        faqOpened.set(false)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    return (
        <div>
            {isFaqOpened && (
                <div
                    ref={faqRef}
                    className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'} scroll-gutter`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <div className="inner">
                        <div className="grid gap-16">
                            <div className="grid gap-10">
                                <h2 className="title">FAQ</h2>
                                <p>FAQ本文</p>
                            </div>
                        </div>

                        <button className="IconBtn close" onClick={handleClose}>
                            <LargeCrossShape />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default faqScreen
