import React, { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import {
    talkStarted,
    talkLogChanging,
    talkLogRemoving,
    talkCtlKeyMode,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import type { MessageType } from '../types/Message.type.ts'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea'
import PictureShape from '@components/shapes/PictureShape'
import UpperArrowShape from '@components/shapes/UpperArrowShape'
import ChatBalloonSelf from '@components/ui/ChatBalloonSelf'
import ChatBalloonOther from '@components/ui/ChatBalloonPersona'
import { DummyTalkLog } from '@data/talk.data.ts'
import { useTranslation } from 'react-i18next'

interface PersonaTalkAppProp {
    isCloseAnimating: boolean
}

const PersonaTalkApp = ({ isCloseAnimating }: PersonaTalkAppProp) => {
    const { t } = useTranslation()
    const bottomRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLDivElement>(null)
    const [messages, setMessages] = useState<MessageType[]>([])
    const [isNewMessageSending, setIsNewMessageSending] = useState(false)
    const [input, setInput] = useState('')
    const [isComposing, setIsComposing] = useState<boolean>(false)
    const isTalkStarted = useStore(talkStarted)
    const isTalkLogChanging = useStore(talkLogChanging)
    const isTalkLogRemoving = useStore(talkLogRemoving)
    const isTalkCtlKeyMode = useStore(talkCtlKeyMode)

    const onSend = () => {
        if (input.trim() === '' || isNewMessageSending) return false

        //送信ボタンを推したら入力フィールドを空にしてフォーカスする
        setInput('')
        inputRef.current?.querySelector('textarea')?.focus()

        talkStarted.set(true)
        setIsNewMessageSending(true)

        // 自分のメッセージ
        const selfMessage: MessageType = {
            id: Date.now().toString() + '-self',
            sender: 'self',
            content: input,
        }

        // ペルソナのメッセージ（ generating 状態）
        const personaMessage: MessageType = {
            id: Date.now().toString() + '-other',
            sender: 'other',
            content: '',
            dummyContentId: 'generating',
            generating: true,
        }

        setMessages([...messages, selfMessage, personaMessage])

        // スクロール実行
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
            })
        })

        // ダミーの応答時間
        setTimeout(() => {
            setIsNewMessageSending(false)

            // モック用ダミーの3種類のレスポンス例をランダムでセット
            const responses = ['sample1', 'sample2', 'sample3']
            const selectedResponse =
                responses[Math.floor(Math.random() * responses.length)]

            // ペルソナのメッセージを更新
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === personaMessage.id
                        ? {
                              ...msg,
                              dummyContentId: selectedResponse,
                              generating: false,
                          }
                        : msg
                )
            )

            // ペルソナの最新のバルーンの位置にスクロールする
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    const balloons = document.querySelectorAll(
                        '.ChatBalloon--persona'
                    )
                    if (balloons.length > 0) {
                        const lastBalloon = balloons[
                            balloons.length - 1
                        ] as HTMLElement
                        gsap.to(window, {
                            duration: 0.6,
                            ease: 'ease4.out',
                            scrollTo: {
                                y: lastBalloon,
                                offsetY: 64,
                            },
                        })
                    }
                })
            })
        }, 3000)
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        // CtlまたはCmd+Enterで送信するモードの場合（現在、このモードへの切り替え機能なし）
        if (isTalkCtlKeyMode) {
            if (event.keyCode === 13) {
                // event.key === "Enter"
                // IME変換中なら送信処理をスキップ
                if (isComposing) {
                    return
                }
                if (event.ctrlKey || event.metaKey) {
                    // Cmd（Mac）または Ctrl+Enter で送信
                    event.preventDefault() // 改行防止
                    onSend()
                }
                // Enter 単体の場合は改行挿入（何も防がない）
            }
            return
        }

        // 通常モードの場合
        if (event.keyCode === 13) {
            // event.key === "Enter"
            // IME変換中なら送信処理をスキップ
            if (isComposing) {
                return
            }
            if (event.shiftKey) {
                // Shift+Enter: 改行を許可（デフォルト動作）
                return
            } else {
                // Enter 単体: 送信処理
                event.preventDefault() // 改行防止
                onSend()
            }
        }
    }

    const onAnimationEnd = () => {
        //フェードアウト後、talkLogRemoving が true なら messages を初期化
        if (talkLogRemoving.get()) {
            setMessages([])
            talkLogRemoving.set(false)
            talkStarted.set(false)
        }

        //フェードアウト後、talkLogChanging が true なら messages を新しい内容に更新
        if (talkLogChanging.get()) {
            setMessages(DummyTalkLog)
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    talkLogChanging.set(false)
                    const bottom =
                        document.documentElement.scrollHeight -
                        document.documentElement.clientHeight
                    window.scroll(0, bottom)
                })
            })
        }
    }

    return (
        <div>
            <div
                className={`PersonaTalkLog ${isTalkLogRemoving || isTalkLogChanging ? 'PersonaTalkLog--removing' : ''} ${isNewMessageSending ? 'PersonaTalkLog--new-message-sending' : ''}`}
                onAnimationEnd={onAnimationEnd}
            >
                {messages.map((msg, index) =>
                    msg.sender === 'self' ? (
                        <ChatBalloonSelf key={index} content={msg.content} />
                    ) : (
                        <ChatBalloonOther key={index} message={msg} />
                    )
                )}
                <div className="PersonaTalkLog-bottom-anchor" ref={bottomRef} />
            </div>

            <div
                className={`PersonaTalkInput ${isTalkStarted ? 'PersonaTalkInput--started' : 'PersonaTalkInput--before-started'} ${isCloseAnimating ? 'PersonaTalkInput--close' : 'PersonaTalkInput--open'}`}
            >
                <div className="clip">
                    <div className="inner">
                        <div
                            className={`label ${isTalkStarted ? 'label--hidden' : ''}`}
                        >
                            {t('personaTalk.input.initialMessage')}
                        </div>
                        <div ref={inputRef} className="input">
                            <AutoResizingTextarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e)}
                                onCompositionStart={() => setIsComposing(true)}
                                onCompositionEnd={() => setIsComposing(false)}
                                minHeight={26}
                                maxHeight={156}
                                placeholder={t('personaTalk.input.placeholder')}
                                singleLine={true}
                            />
                            <div className="control">
                                <button className="btn">
                                    <PictureShape />
                                </button>
                                <button
                                    className="btn btn--submit"
                                    onClick={onSend}
                                    disabled={
                                        input.trim() === '' ||
                                        isNewMessageSending
                                    }
                                >
                                    <UpperArrowShape />
                                </button>
                            </div>
                        </div>
                        {/*
                        <div
                            className={`setting ${isTalkStarted ? 'setting--started' : 'setting--before-started'}`}
                        >
                            <label>
                                <input type="checkbox" checked={talkCtlKeyMode.get()} onChange={(e) => talkCtlKeyMode.set(e.target.checked)} />
                                <div className="marker">
                                    <SmallCheckShape />
                                </div>
                                <span className="flex items-center flex-wrap">
                                    Ctrl (Macは
                                    <span className="block px-[2px]">
                                        <MacCmdKeyShape />
                                    </span>
                                    ) ＋Enterで送信
                                </span>
                            </label>
                        </div>
                        */}
                    </div>
                </div>
            </div>

            <div className="overlay"></div>
        </div>
    )
}

export default PersonaTalkApp
