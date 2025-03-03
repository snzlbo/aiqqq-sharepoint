import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import { settingOpened } from '@store/modalStore'
import Btn from 'package/mock-components/Btn'

const SettingModal = () => {
    const isSettingOpened = useStore(settingOpened)

    const onClose = () => {
        settingOpened.set(!isSettingOpened)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onClose)

    return (
        <div>
            {isSettingOpened && (
                <section
                    className={`Modal ${isCloseAnimating ? 'Modal--close' : 'Modal--open'}`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <button className="overlay" onClick={handleClose}></button>
                    <div className="content">
                        <div className="grid gap-4">
                            <h1 className="text-lg">設定画面のモーダル</h1>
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
                                    variant="primary"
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
