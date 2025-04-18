import React, { useRef, useState } from 'react'
import { talkStarted } from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'

interface PersonaTalkSettingsProps {
    setIsLogListOpen: (isLogListOpen: boolean) => void
    setIsRemoveConfirmModalOpened: (isRemoveConfirmModalOpened: boolean) => void
    setIsExpertSettingModalOpened: (isExpertSettingModalOpened: boolean) => void
}

const PersonaTalkSettings = ({
    setIsLogListOpen,
    setIsRemoveConfirmModalOpened,
    setIsExpertSettingModalOpened,
}: PersonaTalkSettingsProps) => {
    const pulldownRef = useRef<HTMLDivElement>(null)
    const [isFocused, setIsFocused] = useState(false)
    const isTalkStarted = useStore(talkStarted)

    useClickOutside(pulldownRef, isFocused, () => setIsFocused(false))

    const handleDelete = () => {
        setIsFocused(false)
        setIsRemoveConfirmModalOpened(true)
    }

    return (
        <div
            className={`Pulldown ${isFocused ? 'Pulldown--active' : ''}`}
            ref={pulldownRef}
        >
            <button
                className={`btn ${isFocused ? 'btn--active' : ''}`}
                onClick={() => setIsFocused(!isFocused)}
            >
                会話設定
            </button>
            <div className="cover">
                <div className="options">
                    <button
                        className="option"
                        onClick={() => {
                            setIsLogListOpen(true)
                            setIsFocused(false)
                        }}
                    >
                        会話履歴
                    </button>
                    {isTalkStarted && (
                        <button className="option" onClick={handleDelete}>
                            会話削除
                        </button>
                    )}
                    <button
                        className="option"
                        onClick={() => {
                            setIsExpertSettingModalOpened(true)
                        }}
                    >
                        個別会話プロンプト設定
                    </button>
                </div>
            </div>
        </div>
    )
}

export default PersonaTalkSettings
