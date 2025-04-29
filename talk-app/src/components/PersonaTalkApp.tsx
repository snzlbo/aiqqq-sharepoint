import React, { useRef, useState, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { v4 as uuidv4 } from 'uuid'
import { createChatLog } from 'src/server/database/chatlog.ts'
gsap.registerPlugin(ScrollToPlugin)
import {
    currentPersonaId,
    talkStarted,
    talkLogChanging,
    talkLogRemoving,
    talkCtlKeyMode,
    selectedTalkLog,
    currentTalkLogConvoId,
    language,
    currentExpertData
} from '@store/store.ts'
import { getPersonaById } from 'src/server/database/persona.ts'
import { useStore } from '@nanostores/react'
import type { MessageLog } from '../types/Message.type.ts'
import type { PersonaTypes } from '../types/Persona.types.ts'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea'
import PictureShape from '@components/shapes/PictureShape'
import UpperArrowShape from '@components/shapes/UpperArrowShape'
import ChatBalloonSelf from '@components/ui/ChatBalloonSelf'
import ChatBalloonOther from '@components/ui/ChatBalloonPersona'
import { answer } from 'src/server/utils/chatApi.ts'
import type { Chatlog } from 'src/types/Chatlog.types.ts'
import { useTranslation } from 'react-i18next'
import { defaultExpertModeValues } from 'src/types/Expert.types.ts'

interface PersonaTalkAppProp {
    isCloseAnimating: boolean
}

const PersonaTalkApp = ({ isCloseAnimating }: PersonaTalkAppProp) => {
    const { t } = useTranslation()
    const bottomRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLDivElement>(null)
    const [messages, setMessages] = useState<MessageLog[]>([])
    const [isNewMessageSending, setIsNewMessageSending] = useState(false)
    const [input, setInput] = useState('')
    const [conversationId, setConversationId] = useState('das')
    const [isComposing, setIsComposing] = useState<boolean>(false)
    const isTalkStarted = useStore(talkStarted)
    const isTalkLogChanging = useStore(talkLogChanging)
    const isTalkLogRemoving = useStore(talkLogRemoving)
    const isTalkCtlKeyMode = useStore(talkCtlKeyMode)
    const personaId = currentPersonaId.get()
    const llmLanguage = language.get()
    const expertData = currentExpertData.get()
    const [currentPersona, setCurrentPersona] = useState<PersonaTypes>(
        {} as PersonaTypes
    )

    useEffect(() => {
        if (!personaId) {
            console.error('Persona ID is not set.')
            return
        }

        getPersonaById(personaId)
            .then((persona) => {
                if (!persona) {
                    console.error(`Persona with ID ${personaId} not found.`)
                    return
                }
                setCurrentPersona(persona)
            })
            .catch((error) => {
                console.error('Error fetching persona:', error)
            })

        const storedConversationId = sessionStorage.getItem(
            `conversation_${personaId}`
        )
        if (storedConversationId) {
            setConversationId(storedConversationId)
        } else {
            sessionStorage.setItem(
                `conversation_${personaId}`,
                uuidv4().slice(0, 7)
            )
            setConversationId(uuidv4().slice(0, 7))
        }
    }, [personaId])

    useEffect(() => {
        currentTalkLogConvoId.set(conversationId)
    }, [conversationId])

    const onSend = async () => {
        if (input.trim() === '' || isNewMessageSending) return false

        setInput('')
        talkStarted.set(true)
        setIsNewMessageSending(true)
        console.log('### currentPersona', currentPersona)

        const userMessage: MessageLog = {
            conversationId: conversationId,
            role: 'user',
            content: input,
            generating: false,
        }

        const botMessage: MessageLog = {
            conversationId: conversationId,
            role: 'assistant',
            content: input,
            generating: true,
        }
        setMessages([...messages, userMessage, botMessage])

        try {
            const stream = await answer(
                llmLanguage,
                conversationId,
                input,
                Number(personaId)
            )
            let fullResponse = ''

            for await (const chunk of stream) {
                //   if (abortControllerRef.current?.signal.aborted) {
                //     break
                //   }

                const updatedResponse = fullResponse + chunk
                fullResponse = updatedResponse

                setMessages((prevMessages) => {
                    const updatedMessages = [...prevMessages]
                    updatedMessages[updatedMessages.length - 1] = {
                        ...updatedMessages[updatedMessages.length - 1],
                        content: updatedResponse,
                    }
                    return updatedMessages
                })
            }
        } catch (error) {
            console.error('Error:', error)
        } finally {
            console.log('### messages', messages)
            setMessages((prevMessages) => {
                const updatedMessages = [...prevMessages]
                createChatLog({
                    persona_id: Number(personaId),
                    conversation_id: conversationId,
                    content:
                        updatedMessages[updatedMessages.length - 1].content,
                    prompt: '',
                    role: 'assistant',
                    model: expertData?.chat_model || defaultExpertModeValues.chat_model,
                })
                updatedMessages[updatedMessages.length - 1] = {
                    ...updatedMessages[updatedMessages.length - 1],
                    generating: false,
                }
                return updatedMessages
            })
            setIsNewMessageSending(false)
        }
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        // CtlまたはCmd+Enterで送信するモードの場合（現在、このモードへの切り替え機能なし）
        if (isTalkCtlKeyMode) {
            if (event.key === 'Enter') {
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
        if (event.key === 'Enter') {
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
            const talksLog = selectedTalkLog.get()
            const parsedTalkLog = talksLog.map((log: Chatlog) => {
                return {
                    conversationId: log.conversation_id,
                    role: log.role,
                    content: log.content,
                    generating: false,
                } as MessageLog
            })
            setMessages(parsedTalkLog)
            setConversationId(talksLog[0].conversation_id)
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
                    msg.role === 'user' ? (
                        <ChatBalloonSelf key={index} content={msg.content} />
                    ) : (
                        <ChatBalloonOther
                            key={index}
                            message={msg}
                            isGenerating={isNewMessageSending}
                            persona={currentPersona}
                        />
                    )
                )}
                {/* {messages.map((msg, index) =>
                    msg.sender === 'self' ? (
                        <ChatBalloonSelf key={index} content={msg.content} />
                    ) : (
                        <ChatBalloonOther key={index} message={msg} />
                    )
                )} */}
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
