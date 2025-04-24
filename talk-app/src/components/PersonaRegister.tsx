import React, { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import {
    BackfaceScrollingDisabled,
    bottomAppBarOpened,
    homeOpened,
    homePositionShift,
    personaRegisterOpened,
    currentPrompts,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import type { CreatePersonaDto, PersonaTypes } from '../types/Persona.types.ts'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import Btn from 'package/mock-components/Btn'
import useAnimationClose from 'package/hooks/useAnimationClose'
import ImageSettingModal from '@components/modals/ImageSettingModal'
import KeywordToggle from 'package/mock-components/KeywordToggle'
import { type UploadImageProps } from 'package/mock-components/DropZone'
import PersonaRegisterExtract from '@components/PersonaRegisterExtract'
import PersonaRegisterEditor from '@components/PersonaRegisterEditor'
import DialogModal from 'package/mock-components/DialogModal'
import ExpertExtractPromptSettingModal from '@components/modals/ExpertExtractPromptSettingModal'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'
import { generateImage, image2Text } from 'src/server/utils/imageApi.ts'

interface PersonaRegisterProps {
    onCreate: (persona: CreatePersonaDto, group_name?: string) => Promise<void>
}

const PersonaRegister = ({ onCreate }: PersonaRegisterProps) => {
    const prompts = useStore(currentPrompts)
    const defaultPrompt =
        '## 基本情報\n\n- 性別\n- 年齢\n- 職業\n- 年収\n- 在住地域（市町村）\n- 結婚有無\n- 家族構成\n- 生活家族構成\n- 趣味\n\n## 詳細な人格\n\n### ビッグファイブ特性スコア: 各項目を0-100でスコアリング\n\n- 開放性:\n- 誠実性\n- 外向性\n- 協調性\n- 神経症傾向\n\n### 価値観と信念: 最も重視する価値、重視しない価値それぞれのTOP3を選択してください。\n\n1. 自己主導：独立した思考と行動、創造性、探求を重視する。\n2. 刺激：興奮、新規性、人生における挑戦を求める。\n3. 快楽主義：自己の喜びや感覚的な満足を追求する。\n4. 達成：個人的な成功を通じて社会的な基準に従って能力を示すことを重視する。\n5. 権力：社会的地位とステータス、人やリソースの支配や制御を重視する。\n6. 安全：社会、関係、自己の安全性、調和、安定を重視する。\n7. 同調：社会的期待や規範に反する行動、傾向、衝動の抑制を重視する。\n8. 伝統：文化や宗教によって提供される習慣や考えの尊重、受容、関与を重'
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
    const [manualPrompt, setManualPrompt] = useState(defaultPrompt)
    const [manualDraft, setManualDraft] = useState<CreatePersonaDto | null>(
        null
    )
    const [filePrompt, setFilePrompt] = useState('')
    const [fileDraft, setFileDraft] = useState<CreatePersonaDto | null>(null)
    const [isImageSettingModalOpened, setIsImageSettingModalOpened] =
        useState(false)
    const [isEditConfirmModalOpened, setIsEditConfirmModalOpened] =
        useState(false)
    const [isExpertSettingModalOpened, setIsExpertSettingModalOpened] =
        useState(false)
    const [isExtractedOnce, setIsExtractedOnce] = useState(false)
    const [groupName, setGroupName] = useState<string | null>(null)

    //isFileModeがtrueかどうかで使用する状態を切り替える
    const draft = useMemo(
        () => (isFileMode ? fileDraft : manualDraft),
        [isFileMode, fileDraft, manualDraft]
    )
    const setDraft = useMemo(
        () => (isFileMode ? setFileDraft : setManualDraft),
        [isFileMode, setFileDraft, setManualDraft]
    )
    const prompt = useMemo(
        () => (isFileMode ? filePrompt : manualPrompt),
        [isFileMode, filePrompt, manualPrompt]
    )
    const setPrompt = (prompt: string) =>
        isFileMode ? setFilePrompt(prompt) : setManualPrompt(prompt)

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
        setManualPrompt(defaultPrompt)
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

    const handleExtract = async () => {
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
        setFilePrompt('')

        //仮想のロード時間
        setIsExtractedOnce(true)
        await handleGenerate()
    }

    const handleGenerateImage = async (profile_description?: string) => {
        setIsPersonaGenerating(true)
        const generatedBlob = await generateImage(
            (prompts?.img_gen_prompt ?? '') +
                '\n' +
                (profile_description ?? prompt),
            draft?.img_gen_model ?? 'dall-e-3'
        )
        setDraft((prev) => {
            return {
                ...prev,
                name: prev?.name ?? '',
                other_description: prev?.other_description ?? '',
                group_id: prev?.group_id ?? null,
                thumb_file: generatedBlob,
            }
        })
        setIsPersonaGenerating(false)
    }

    const handleGenerate = async () => {
        setIsPersonaGenerating(true)
        let profile_description = prompt

        if (isFileMode) {
            setIsPromptExtracting(true)
            const prompt =
                prompts?.gemini_extract_text_prompt +
                '\n' +
                prompts?.format_extraction_prompt
            const generatedDesc = await image2Text(extractionSource[0], prompt)
            if (generatedDesc) {
                setFilePrompt(generatedDesc)
                profile_description = generatedDesc
            }
            setIsPromptExtracting(false)
        }
        await handleGenerateImage(profile_description)
    }

    const handleRegisterSubmit = () => {
        if (draft)
            onCreate(
                { ...draft, profile_description: prompt },
                groupName ?? undefined
            )
        handleClose()
    }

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
                                <h2 className="title">ペルソナ生成</h2>
                                <div className="grid gap-3">
                                    <div className="toggle">
                                        <KeywordToggle
                                            value={!isFileMode}
                                            trueOption={{
                                                label: '手動入力',
                                                onSelect: () => {
                                                    switchInputMode('manual')
                                                },
                                            }}
                                            falseOption={{
                                                label: 'ファイルから入力',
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
                                                    ペルソナを規定する文章を入力して生成するを押してください。
                                                    <br />
                                                </p>
                                            ) : (
                                                <p>
                                                    名前と属性を入力してください。
                                                    <br />
                                                    属性はその人となりがわかるような文章にするとあとで探しやすいです。またグループを設定することもできます。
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
                                    setGroupName={setGroupName}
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
                                        label="生成する"
                                        color="primary"
                                        onClick={handleGenerate}
                                        disabled={
                                            isPersonaGenerating ||
                                            (isFileMode
                                                ? filePrompt.trim() === ''
                                                : manualPrompt?.trim() === '')
                                        }
                                    />
                                </div>
                                <div
                                    className={`group group--edit ${draft ? 'group--show' : 'group--hide'}`}
                                >
                                    <Btn
                                        size="sm"
                                        label="戻る"
                                        color="secondly"
                                        border="none"
                                        onClick={() =>
                                            setIsEditConfirmModalOpened(true)
                                        }
                                    />
                                    <Btn
                                        size="sm"
                                        label="確定する"
                                        color="quaternary"
                                        border="none"
                                        onClick={handleRegisterSubmit}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <ImageSettingModal
                        handleGenerateImage={handleGenerateImage}
                        isOpened={isImageSettingModalOpened}
                        setIsOpened={setIsImageSettingModalOpened}
                        draft={draft}
                        setDraft={setDraft}
                    />

                    {/* 以下、モーダル要素 */}

                    {isEditConfirmModalOpened && (
                        <DialogModal
                            label={<div>ペルソナ説明文章を変更しますか？</div>}
                            message={
                                <p>
                                    変更すると、生成されたペルソナの
                                    <br />
                                    名前や画像、属性などが削除されます。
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
                                            label="変更する"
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
