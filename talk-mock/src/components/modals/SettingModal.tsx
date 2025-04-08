import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import { BackfaceScrollingDisabled, settingOpened } from '@store/store.ts'
import Btn from 'package/mock-components/Btn'

const SettingModal = () => {
    const isSettingOpened = useStore(settingOpened)

    const onBeforeClose = () => {
        BackfaceScrollingDisabled.set(false)
    }

    const onClose = () => {
        settingOpened.set(!isSettingOpened)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    return (
        <div>
            {isSettingOpened && (
                <section
                    className={`Modal ${isCloseAnimating ? 'Modal--close' : 'Modal--open'}`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <button className="overlay" onClick={handleClose}></button>
                    <div className="content p-10">
                        <div className="grid gap-4">
                            <h1 className="text-lg">
                                （仮デザイン）設定画面のモーダル
                            </h1>
                            <p className="text-sm">
                                この文章はダミーです。文字の大きさ、量、字間、行間等を確認するために入れています。この文章はダミーです。文字の大きさ、量、字間、行間等を確認するために入れています。この文章はダミーです。文字の大きさ100W
                            </p>
                            <p className="text-sm">
                                この文章はダミーです。文字の大きさ、量、字間、行間等を確認するために入れています。この文章はダミーです。文字の大きさ、量、字間、行間等を確認するために入れています。この文章はダミーです。文字の大きさ100W
                            </p>
                            <div className="flex justify-end">
                                <Btn
                                    label="CLOSE"
                                    onClick={handleClose}
                                    color="primary"
                                />
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    )
}

export default SettingModal
