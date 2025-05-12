import React, { useEffect, useRef, useState } from 'react'
import { talkStarted, talkLogChanging, talkLogRemoving } from '@store/store.ts'
import CrossShape from 'package/mock-components/shapes/CrossShape'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'
import { DummyTalkList, DummyTalkListEn } from '@data/talk.data.ts'
import { useTranslation } from 'react-i18next'

interface PersonaTalkLogListProps {
    isLogListOpen: boolean
    setIsLogListOpen: (isLogListOpen: boolean) => void
}
const PersonaTalkLogList = ({
    isLogListOpen,
    setIsLogListOpen,
}: PersonaTalkLogListProps) => {
    const { t, i18n } = useTranslation()
    const logListRef = useRef<HTMLDivElement>(null)
    const [dummyTalkList1, setDummyTalkList1] = useState(
        DummyTalkList.filter((talk) => talk.date === '2025.3.19')
    )
    const [dummyTalkList2, setDummyTalkList2] = useState(
        DummyTalkList.filter((talk) => talk.date === '2025.3.16')
    )

    useEffect(() => {
        //モック用ダミーデータの切り替え
        if (i18n.language === 'en') {
            setDummyTalkList1(
                DummyTalkListEn.filter((talk) => talk.date === '2025.3.19')
            )
            setDummyTalkList2(
                DummyTalkListEn.filter((talk) => talk.date === '2025.3.16')
            )
        } else {
            setDummyTalkList1(
                DummyTalkList.filter((talk) => talk.date === '2025.3.19')
            )
            setDummyTalkList2(
                DummyTalkList.filter((talk) => talk.date === '2025.3.16')
            )
        }
    }, [i18n.language])

    useClickOutside(logListRef, isLogListOpen, () => setIsLogListOpen(false))

    const messagesChange = () => {
        talkStarted.set(true)
        setIsLogListOpen(false)
        talkLogChanging.set(true)
    }

    return (
        <div
            ref={logListRef}
            className={`PersonaTalkLogList ${isLogListOpen ? 'PersonaTalkLogList--open' : 'PersonaTalkLogList--close'}`}
        >
            <div className="container">
                <div className="head">
                    <div className="label">
                        {t('personaTalk.settings.options.history.label')}
                    </div>
                    <button
                        className="IconBtn"
                        onClick={() => {
                            setIsLogListOpen(false)
                        }}
                        onFocus={() => {
                            /* tabキーでアクセスした場合、ドロワーを有効化する */
                            setIsLogListOpen(true)
                        }}
                    >
                        <CrossShape />
                    </button>
                </div>
                <div className="logs">
                    <div className="log">
                        <div className="date">2025.3.19</div>
                        <ul className="list">
                            {dummyTalkList1.map((talk, index) => (
                                <li className="item" key={index}>
                                    <button
                                        className="session"
                                        onClick={messagesChange}
                                        onFocus={() => {
                                            /* tabキーでアクセスした場合、ドロワーを有効化する */
                                            setIsLogListOpen(true)
                                        }}
                                    >
                                        <span className="time">
                                            {talk.time}
                                        </span>
                                        <span className="title">
                                            {talk.title}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="log">
                        <div className="date">2025.3.16</div>
                        <ul className="list">
                            {dummyTalkList2.map((talk, index) => (
                                <li className="item" key={index}>
                                    <button
                                        className="session"
                                        onClick={messagesChange}
                                        onFocus={() => {
                                            /* tabキーでアクセスした場合、ドロワーを有効化する */
                                            setIsLogListOpen(true)
                                        }}
                                    >
                                        <span className="time">
                                            {talk.time}
                                        </span>
                                        <span className="title">
                                            {talk.title}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PersonaTalkLogList
