import React, { useRef, useState } from 'react'
import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import {
    bottomAppBarOpened,
    homeOpened,
    homePositionShift,
    settingOpened,
    faqOpened,
    exportMode,
} from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import Select from 'package/mock-components/Select'
import Toggle from 'package/mock-components/Toggle'
import DialogModal from 'package/mock-components/DialogModal'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'

const SettingScreen = () => {
    const settingRef = useRef<HTMLDivElement>(null)
    const [isExpertModeOnModalOpened, setIsExpertModeOnModalOpened] =
        useState(false)
    const [isExpertModeOffModalOpened, setIsExpertModeOffModalOpened] =
        useState(false)
    const [expertModePassword, setExpertModePassword] = useState('')
    const isSettingOpened = useStore(settingOpened)
    const isFaqOpened = useStore(faqOpened)
    const isExpertMode = useStore(exportMode)

    const onBeforeClose = () => {
        useCrossFadeOutSetting(settingRef, homePositionShift)

        if (!faqOpened.get()) {
            homeOpened.set(true)
            bottomAppBarOpened.set(true)
        } else {
            window.scrollTo(0, 0)
        }
    }

    const onClose = () => {
        settingOpened.set(false)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    const handleFaqOpen = () => {
        faqOpened.set(true)
        handleClose()
    }

    const handleExpertMode = (newValue: boolean) => {
        if (newValue) {
            setIsExpertModeOnModalOpened(true)
        } else {
            setIsExpertModeOffModalOpened(true)
        }
    }

    return (
        <div>
            {isSettingOpened && (
                <div
                    ref={settingRef}
                    className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'} scroll-gutter`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <div className="inner">
                        <div className="grid gap-16">
                            <div className="grid gap-10">
                                <h2 className="title">設定</h2>
                                <ul className="TermList">
                                    <li className="item">
                                        <div>言語</div>
                                        <div>
                                            <Select
                                                options={[
                                                    {
                                                        label: '日本語',
                                                        value: 'ja',
                                                        onSelect: () => {},
                                                    },
                                                    {
                                                        label: '英語',
                                                        value: 'en',
                                                        onSelect: () => {},
                                                    },
                                                ]}
                                            />
                                        </div>
                                    </li>
                                    <li className="item">
                                        <div>ペルソナを全て削除する</div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label="削除"
                                                color="secondly"
                                                border="gray"
                                            />
                                        </div>
                                    </li>
                                    <li className="item">
                                        <div>よくあるご質問</div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label="FAQ"
                                                color="secondly"
                                                border="gray"
                                                onClick={handleFaqOpen}
                                            />
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div className="grid gap-10">
                                <div>
                                    <ul className="TermList TermList--single">
                                        <li className="item item--border-bold-primary">
                                            <div className="grid gap-1">
                                                <div className="text-base font-bold">
                                                    エキスパートモード
                                                </div>
                                                <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                    エキスパートモードはプロンプトの書き換えが可能になります。
                                                </p>
                                            </div>
                                            <div>
                                                <Toggle
                                                    value={isExpertMode}
                                                    onRequestToggle={
                                                        handleExpertMode
                                                    }
                                                />
                                            </div>
                                        </li>
                                    </ul>
                                    <ul className="TermList">
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <div>
                                                    ペルソナ抽出プロンプト
                                                </div>
                                                <p className="text-xs leading-[1.6] text-grayscale-600">
                                                    ファイルからペルソナを抽出するプロンプトを編集できます。
                                                </p>
                                            </div>
                                            <div>
                                                <Btn
                                                    size="sm"
                                                    label="編集"
                                                    color="secondly"
                                                    border="gray"
                                                />
                                            </div>
                                        </li>
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <div>全体会話プロンプト</div>
                                                <p className="text-xs leading-[1.6] text-grayscale-600">
                                                    チャット画面での会話の答え方や口調をチューニングできます。
                                                </p>
                                            </div>
                                            <div>
                                                <Btn
                                                    size="sm"
                                                    label="編集"
                                                    color="secondly"
                                                    border="gray"
                                                />
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div>
                                <h3 className="heading heading--large">
                                    その他リンク
                                </h3>
                                <ul className="TermList">
                                    <li className="item">
                                        <div className="grid gap-1">
                                            <div>AIQQQ FLASHを開く</div>
                                            <p className="text-xs leading-[1.6] text-grayscale-600">
                                                瞬時にアイデアを生成するAIブレストシステムです。電通やクライアント企業の任意のデータを学習させながら、事業や商品、コミュニケーションなどあらゆるアイデアを生成することができます。
                                            </p>
                                        </div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label="AIQQQ FLASH"
                                                color="secondly"
                                                border="gray"
                                            />
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div className="flex justify-center mt-[80px]">
                            <Btn
                                size="sm"
                                label="ログアウト"
                                color="secondly"
                            />
                        </div>
                    </div>

                    <button
                        className="IconBtn close"
                        onClick={handleClose}
                        disabled={isFaqOpened}
                    >
                        <LargeCrossShape />
                    </button>
                </div>
            )}

            {/* 以下、モーダル要素 */}

            {isExpertModeOnModalOpened && (
                <DialogModal
                    label={<div>エキスパートモード</div>}
                    message={
                        <div className="ModalProps--passwordField">
                            <p>パスワードを入力してください</p>
                            <div>
                                <input
                                    className="TextField"
                                    type="text"
                                    value={expertModePassword}
                                    onChange={(e) => {
                                        setExpertModePassword(e.target.value)
                                    }}
                                />
                            </div>
                            <p className="notes">
                                パスワードの発行は事務局にお問い合わせください。
                                <br />
                                sample@sample.com
                            </p>
                        </div>
                    }
                    control={(handleDialogModalClose) => (
                        <div>
                            <div className="buttons">
                                <Btn
                                    label="確定"
                                    onClick={() => {
                                        exportMode.set(true)
                                        handleDialogModalClose()
                                    }}
                                    disabled={expertModePassword.trim() === ''}
                                />
                            </div>
                        </div>
                    )}
                    onModalClose={() => {
                        setExpertModePassword('')
                        setIsExpertModeOnModalOpened(false)
                    }}
                />
            )}

            {isExpertModeOffModalOpened && (
                <DialogModal
                    label={<div>エキスパートモードをOFFにする</div>}
                    message={
                        <p>
                            編集したプロンプトはデフォルトに戻ります。
                            <br />
                            よろしいですか？
                        </p>
                    }
                    control={(handleDialogModalClose) => (
                        <div>
                            <div className="buttons">
                                <Btn
                                    label="キャンセル"
                                    color="secondly"
                                    border="gray"
                                    onClick={handleDialogModalClose}
                                />
                                <Btn
                                    label="確定"
                                    onClick={() => {
                                        exportMode.set(false)
                                        handleDialogModalClose()
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    onModalClose={() => setIsExpertModeOffModalOpened(false)}
                />
            )}
        </div>
    )
}

export default SettingScreen
