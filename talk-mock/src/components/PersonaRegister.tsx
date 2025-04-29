import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import {
    BackfaceScrollingDisabled,
    bottomAppBarOpened,
    homeOpened,
    homePositionShift,
    language,
    personaRegisterOpened,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import type { PersonaTypes } from '../types/Persona.types.ts'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import Btn from 'package/mock-components/Btn'
import useAnimationClose from 'package/hooks/useAnimationClose'
import ImageSettingModal from '@components/modals/ImageSettingModal'
import KeywordToggle from 'package/mock-components/KeywordToggle'
import { type UploadImageProps } from 'package/mock-components/DropZone'
import { DummyPersonaData } from '@data/persona.data.ts'
import PersonaRegisterExtract from '@components/PersonaRegisterExtract'
import PersonaRegisterEditor from '@components/PersonaRegisterEditor'
import DialogModal from 'package/mock-components/DialogModal'
import ExpertExtractPromptSettingModal from '@components/modals/ExpertExtractPromptSettingModal'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'
import { Trans, useTranslation } from 'react-i18next'

interface PersonaRegisterProps {
    onCreate: (persona: PersonaTypes) => void
}

const PersonaRegister = ({ onCreate }: PersonaRegisterProps) => {
    const { t, i18n } = useTranslation()
    const registerRef = useRef<HTMLDivElement>(null)
    const layoutRef = useRef<HTMLDivElement>(null)
    const isPersonaRegisterOpened = useStore(personaRegisterOpened)
    const [isPromptExtracting, setIsPromptExtracting] = useState(false)
    const [isPersonaGenerating, setIsPersonaGenerating] = useState(false)
    const [extractionSource, setExtractionSource] = useState<
        UploadImageProps[]
    >([])

    // 手動入力モードとファイル入力モードそれぞれの状態の定義
    const [isFileMode, setIsFileMode] = useState(false)
    const [manualPrompt, setManualPrompt] = useState('')
    const [manualDraft, setManualDraft] = useState<PersonaTypes | null>(null)
    const [filePrompt, setFilePrompt] = useState('')
    const [fileDraft, setFileDraft] = useState<PersonaTypes | null>(null)
    const [isImageSettingModalOpened, setIsImageSettingModalOpened] =
        useState(false)
    const [isEditConfirmModalOpened, setIsEditConfirmModalOpened] =
        useState(false)
    const [isResetConfirmModalOpened, setIsResetConfirmModalOpened] =
        useState(false)
    const [isExpertSettingModalOpened, setIsExpertSettingModalOpened] =
        useState(false)
    const [isExtractedOnce, setIsExtractedOnce] = useState(false)

    //isFileModeがtrueかどうかで使用する状態を切り替える
    const draft = isFileMode ? fileDraft : manualDraft
    const setDraft = isFileMode ? setFileDraft : setManualDraft
    const prompt = isFileMode ? filePrompt : manualPrompt
    const setPrompt = (prompt: string) =>
        isFileMode ? setFilePrompt(prompt) : setManualPrompt(prompt)

    const currentLanguage = useStore(language)

    const onBeforeClose = () => {
        useCrossFadeOutSetting(registerRef, homePositionShift)
        homeOpened.set(true)
        bottomAppBarOpened.set(true)
    }

    const onClose = () => {
        personaRegisterOpened.set(false)
        setIsFileMode(false)
        setIsExtractedOnce(false)
        setExtractionSource([])
        setManualPrompt(t('dummy.personaRegisterDefaultPrompt'))
        setManualDraft(null)
        setFilePrompt('')
        setFileDraft(null)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    const switchInputMode = (mode: 'manual' | 'file') => {
        switch (mode) {
            case 'manual':
                setExtractionSource([])
                setIsFileMode(false)
                break
            case 'file':
                setIsFileMode(true)
                break
        }
    }

    const handleExtract = () => {
        if (layoutRef.current) {
            gsap.to(window, {
                duration: 0.6,
                ease: 'power2.out',
                scrollTo: {
                    y: layoutRef.current,
                    offsetY: 30,
                },
            })
        }
        setIsPromptExtracting(true)
        setFilePrompt('')

        //仮想のロード時間
        setTimeout(() => {
            setIsExtractedOnce(true)
            setIsPromptExtracting(false)
            setFilePrompt(
                '#画像から抽出したプロンプトをここに表示\n\n' +
                    t('dummy.personaRegisterDefaultPrompt')
            )
        }, 3000)
    }

    const handleGenerate = () => {
        setIsPersonaGenerating(true)

        //仮想のロード時間
        setTimeout(() => {
            setIsPersonaGenerating(false)
            if (isFileMode) {
                setFileDraft(DummyPersonaData[0])
            }
            if (!isFileMode) {
                setManualDraft(DummyPersonaData[0])
            }
        }, 3000)
    }

    const handleRegisterSubmit = () => {
        if (draft) onCreate(draft)
        handleClose()
    }

    useEffect(() => {
        setManualPrompt(t('dummy.personaRegisterDefaultPrompt'))
    }, [i18n, currentLanguage])

    useEffect(() => {
        if (isExpertSettingModalOpened) {
            BackfaceScrollingDisabled.set(true)
            return
        }
        BackfaceScrollingDisabled.set(false)
    }, [isExpertSettingModalOpened])

    return (
        <div>
            {isPersonaRegisterOpened && (
                <div>
                    <div
                        ref={registerRef}
                        className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'}`}
                        onAnimationEnd={handleAnimationEnd}
                    >
                        <div className="PersonaRegister">
                            <div className="head">
                                <h2 className="title">
                                    {t('personaRegister.title')}
                                </h2>
                                <div className="grid gap-3">
                                    <div className="toggle">
                                        <KeywordToggle
                                            value={!isFileMode}
                                            trueOption={{
                                                label: t(
                                                    'personaRegister.manualMode.label'
                                                ),
                                                onSelect: () => {
                                                    switchInputMode('manual')
                                                },
                                            }}
                                            falseOption={{
                                                label: t(
                                                    'personaRegister.fileMode.label'
                                                ),
                                                onSelect: () => {
                                                    switchInputMode('file')
                                                },
                                            }}
                                        />
                                    </div>
                                    {!isFileMode && (
                                        <div className="guide">
                                            {!manualDraft ? (
                                                <p>
                                                    {t(
                                                        'personaRegister.manualMode.guide1'
                                                    )}
                                                </p>
                                            ) : (
                                                <p>
                                                    <Trans
                                                        i18nKey={
                                                            'personaRegister.manualMode.guide2'
                                                        }
                                                    />
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {isFileMode && (
                                <PersonaRegisterExtract
                                    extractionSource={extractionSource}
                                    setExtractionSource={setExtractionSource}
                                    isPromptExtracting={isPromptExtracting}
                                    handleExtract={handleExtract}
                                    setIsExpertSettingModalOpened={
                                        setIsExpertSettingModalOpened
                                    }
                                />
                            )}

                            <div ref={layoutRef}>
                                <PersonaRegisterEditor
                                    draft={draft}
                                    setDraft={setDraft}
                                    prompt={prompt}
                                    setPrompt={setPrompt}
                                    isPromptExtracting={isPromptExtracting}
                                    isPersonaGenerating={isPersonaGenerating}
                                    isFileMode={isFileMode}
                                    isExtractedOnce={isExtractedOnce}
                                    setIsImageSettingModalOpened={
                                        setIsImageSettingModalOpened
                                    }
                                    setIsEditConfirmModalOpened={
                                        setIsEditConfirmModalOpened
                                    }
                                />
                            </div>
                        </div>
                        <button className="IconBtn close" onClick={handleClose}>
                            <LargeCrossShape />
                        </button>

                        <div
                            className={`BottomNavigation ${draft ? 'navigation--edit' : ''}`}
                        >
                            <div className="navigation">
                                <div
                                    className={`group group--center ${!draft ? 'group--show' : 'group--hide'}`}
                                >
                                    <Btn
                                        label={t(
                                            'personaRegister.common.generate'
                                        )}
                                        color="primary"
                                        onClick={handleGenerate}
                                        disabled={
                                            isFileMode
                                                ? filePrompt.trim() === ''
                                                : manualPrompt.trim() === ''
                                        }
                                    />
                                </div>
                                <div
                                    className={`group group--edit ${draft ? 'group--show' : 'group--hide'}`}
                                >
                                    <Btn
                                        size="sm"
                                        label={t('personaRegister.common.back')}
                                        color="secondly"
                                        border="none"
                                        onClick={() =>
                                            setIsResetConfirmModalOpened(true)
                                        }
                                    />
                                    <Btn
                                        size="sm"
                                        label={t(
                                            'personaRegister.common.confirm'
                                        )}
                                        color="quaternary"
                                        border="none"
                                        onClick={handleRegisterSubmit}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <ImageSettingModal
                        isOpened={isImageSettingModalOpened}
                        setIsOpened={setIsImageSettingModalOpened}
                    />

                    {/* 以下、モーダル要素 */}

                    {isEditConfirmModalOpened && (
                        <DialogModal
                            label={
                                <div>
                                    {t(
                                        'personaRegister.editConfirmModal.title'
                                    )}
                                </div>
                            }
                            message={
                                <p>
                                    <Trans
                                        i18nKey={
                                            'personaRegister.editConfirmModal.message'
                                        }
                                    />
                                </p>
                            }
                            control={(handleDialogModalClose) => (
                                <div>
                                    <div className="buttons">
                                        <Btn
                                            label={t(
                                                'personaRegister.editConfirmModal.cancel'
                                            )}
                                            color="secondly"
                                            border="gray"
                                            onClick={handleDialogModalClose}
                                        />
                                        <Btn
                                            label={t(
                                                'personaRegister.editConfirmModal.change'
                                            )}
                                            onClick={() => {
                                                setDraft(null)
                                                handleDialogModalClose()
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                            onModalClose={() =>
                                setIsEditConfirmModalOpened(false)
                            }
                        />
                    )}

                    {isResetConfirmModalOpened && (
                        <DialogModal
                            message={
                                <p>
                                    <Trans
                                        i18nKey={
                                            'personaRegister.resetConfirmModal.message'
                                        }
                                    />
                                </p>
                            }
                            control={(handleDialogModalClose) => (
                                <div>
                                    <div className="buttons">
                                        <Btn
                                            label={t(
                                                'personaRegister.resetConfirmModal.no'
                                            )}
                                            color="secondly"
                                            border="gray"
                                            onClick={handleDialogModalClose}
                                        />
                                        <Btn
                                            label={t(
                                                'personaRegister.resetConfirmModal.yes'
                                            )}
                                            onClick={() => {
                                                setDraft(null)
                                                handleDialogModalClose()
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                            onModalClose={() =>
                                setIsResetConfirmModalOpened(false)
                            }
                        />
                    )}

                    <ExpertExtractPromptSettingModal
                        isOpened={isExpertSettingModalOpened}
                        setIsOpened={setIsExpertSettingModalOpened}
                    />
                </div>
            )}
        </div>
    )
}

export default PersonaRegister
