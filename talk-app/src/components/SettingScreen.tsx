import React, { useEffect, useRef, useState } from 'react'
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
import { Trans, useTranslation } from 'react-i18next'
import { EXPERT_PASSWORD } from 'astro:env/client'
import { getExpertMode, updateExpertMode } from 'src/server/database/expert.ts'
import type { UpdateExpertModeDto, ExpertMode } from 'src/types/Expert.types.ts'
import { clearTable } from 'src/server/database/base'

const SettingScreen = ({ fetch }: { fetch: () => Promise<void> }) => {
    const { t, i18n } = useTranslation()
    const settingRef = useRef<HTMLDivElement>(null)
    const [isExpertModeOnModalOpened, setIsExpertModeOnModalOpened] =
        useState(false)
    const [isExpertModeOffModalOpened, setIsExpertModeOffModalOpened] =
        useState(false)
    const [expertModePassword, setExpertModePassword] = useState('')
    const [currentExpertMode, setCurrentExpertMode] = useState<ExpertMode | null>(null)
    const isSettingOpened = useStore(settingOpened)
    const isFaqOpened = useStore(faqOpened)
    const isExpertMode = useStore(exportMode)

    useEffect(() => {
        getExpertMode()
            .then((data) => {
                if (data) {
                    setCurrentExpertMode(data)
                    exportMode.set(data.is_enabled)
                }
            })
    }, [])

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

    const toggleExpertMode = (toggle: boolean) => {
        if (toggle) {
            if (expertModePassword === EXPERT_PASSWORD) {
                setIsExpertModeOnModalOpened(false)
                exportMode.set(true)
                handleUpdate({ is_enabled: true } as UpdateExpertModeDto)
            } else {
                alert('パスワードが間違っています。')
            }
        } else {
            setIsExpertModeOffModalOpened(false)
            exportMode.set(false)
            handleUpdate({ is_enabled: false } as UpdateExpertModeDto)
        }
    }

    const handleUpdate = (updateItem: UpdateExpertModeDto) => {
        if (currentExpertMode?.id) {
            const payload = { ...currentExpertMode, ...updateItem }
            updateExpertMode(payload)
            .then(() => {
                alert('エキスパートモードが更新されました。')
            })
        } else {
            console.error('Expert mode ID is missing.')
        }
    }
    const updateImageGenModel = (newValue: string) => {
        handleUpdate({ img_gen_model: newValue } as UpdateExpertModeDto)
    }

    const handleImageGenPrompt = (newValue: string) => {
        handleUpdate({ img_gen_prompt: newValue } as UpdateExpertModeDto)
    }

    const handleExtractionPrompt = (newValue: string) => {
        handleUpdate({ gemini_extract_text_prompt: newValue } as UpdateExpertModeDto)
    }

    const handleChatPrompt = (newValue: string) => {
        handleUpdate({ chat_prompt: newValue } as UpdateExpertModeDto)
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

    const logout = () => {
        window.location.href =
            'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/_layouts/closeConnection.aspx?loginasanotheruser=true'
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
                                <h2 className="title">{t('setting.title')}</h2>
                                <ul className="TermList">
                                    <li className="item">
                                        <div>{t('setting.language.label')}</div>
                                        <div>
                                            <Select
                                                options={[
                                                    {
                                                        label: t(
                                                            'setting.language.options.ja'
                                                        ),
                                                        value: 'ja',
                                                        onSelect: () => {
                                                            i18n.changeLanguage(
                                                                'ja'
                                                            )
                                                        },
                                                    },
                                                    {
                                                        label: t(
                                                            'setting.language.options.en'
                                                        ),
                                                        value: 'en',
                                                        onSelect: () => {
                                                            i18n.changeLanguage(
                                                                'en'
                                                            )
                                                        },
                                                    },
                                                ]}
                                                defaultValue={t(
                                                    `setting.language.options.${i18n.language}`
                                                )}
                                            />
                                        </div>
                                    </li>
                                    <li className="item">
                                        <div>
                                            {t(
                                                'setting.deleteAllPersona.label'
                                            )}
                                        </div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label={t(
                                                    'setting.deleteAllPersona.button.label'
                                                )}
                                                color="secondly"
                                                border="gray"
                                                onClick={async () => {
                                                    await clearTable()
                                                    await fetch()
                                                }}
                                            />
                                        </div>
                                    </li>
                                    <li className="item">
                                        <div>{t('setting.faq.label')}</div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label={t(
                                                    'setting.faq.button.label'
                                                )}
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
                                                    {t(
                                                        'setting.expertMode.label'
                                                    )}
                                                </div>
                                                {!isExpertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.expertMode.notes'
                                                        )}
                                                    </p>
                                                )}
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
                                </div>
                                <div>
                                    <h3 className="heading">
                                        {t('setting.personaExtraction.label')}
                                    </h3>
                                    <ul className="TermList">
                                        <li className="item">
                                            <div>
                                                {t(
                                                    'setting.defaultLanguageModel.label'
                                                )}
                                            </div>
                                            <div>
                                                {isExpertMode && (
                                                    <Select
                                                        options={[
                                                            {
                                                                label: 'GPT-4o',
                                                                value: 'gpt-4o',
                                                                onSelect:
                                                                    () => {},
                                                            },
                                                        ]}
                                                    />
                                                )}
                                            </div>
                                        </li>
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <p>
                                                    {t(
                                                        'setting.personaExtractionPrompt.label'
                                                    )}
                                                </p>
                                                {!isExpertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.personaExtractionPrompt.notes'
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                {isExpertMode && (
                                                    <Btn
                                                        size="sm"
                                                        label={t(
                                                            'setting.common.edit'
                                                        )}
                                                        color="secondly"
                                                        border="gray"
                                                    />
                                                )}
                                            </div>
                                        </li>
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <p>
                                                    {t(
                                                        'setting.globalConversationPrompt.label'
                                                    )}
                                                </p>
                                                {!isExpertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.globalConversationPrompt.notes'
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                {isExpertMode && (
                                                    <Btn
                                                        size="sm"
                                                        label={t(
                                                            'setting.common.edit'
                                                        )}
                                                        color="secondly"
                                                        border="gray"
                                                    />
                                                )}
                                            </div>
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="heading">
                                        {t('setting.generateImage.label')}
                                    </h3>
                                    <ul className="TermList">
                                        <li className="item">
                                            <div>
                                                {t(
                                                    'setting.defaultImageGenerationModel.label'
                                                )}
                                            </div>
                                            <div>
                                                {isExpertMode && (
                                                    <Select
                                                        options={[
                                                            {
                                                                label: 'DALL-E3',
                                                                value: 'dall-e-3',
                                                                onSelect:
                                                                    () => { updateImageGenModel('dall-e-3') },
                                                            },
                                                            {
                                                                label: 'Imagen-3',
                                                                value: 'imagen-3.0-generate-002',
                                                                onSelect:
                                                                    () => { updateImageGenModel('imagen-3.0-generate-002') },
                                                            }
                                                        ]}
                                                    />
                                                )}
                                            </div>
                                        </li>
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <p>
                                                    {t(
                                                        'setting.profileImageGenerationPrompt.label'
                                                    )}
                                                </p>
                                                {!isExpertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.profileImageGenerationPrompt.notes'
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                {isExpertMode && (
                                                    <Btn
                                                        size="sm"
                                                        label={t(
                                                            'setting.common.edit'
                                                        )}
                                                        color="secondly"
                                                        border="gray"
                                                    />
                                                )}
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div>
                                <h3 className="heading heading--large">
                                    {t('setting.otherLinks.label')}
                                </h3>
                                <ul className="TermList">
                                    <li className="item">
                                        <div className="grid gap-1">
                                            <div>
                                                {t(
                                                    'setting.openAIQQQFLASH.label'
                                                )}
                                            </div>
                                            <p className="text-xs leading-[1.6] text-grayscale-600">
                                                {t(
                                                    'setting.openAIQQQFLASH.notes'
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label={t(
                                                    'setting.openAIQQQFLASH.button.label'
                                                )}
                                                color="secondly"
                                                border="gray"
                                                onClick={() => {
                                                    window.open(
                                                        'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/Style%20Library/index.aspx',
                                                        '_blank'
                                                    )
                                                }}
                                            />
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div className="flex justify-center mt-[80px]">
                            <Btn
                                size="sm"
                                label={t('setting.logout.label')}
                                color="secondly"
                                onClick={logout}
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
                    label={<div>{t('setting.expertModeOnModal.label')}</div>}
                    message={
                        <div className="ModalProps--passwordField">
                            <p>{t('setting.expertModeOnModal.text')}</p>
                            <div>
                                <input
                                    className="TextField"
                                    type="password"
                                    value={expertModePassword}
                                    onChange={(e) => {
                                        setExpertModePassword(e.target.value)
                                    }}
                                />
                            </div>
                            <p className="notes">
                                <Trans
                                    i18nKey={t(
                                        'setting.expertModeOnModal.notes'
                                    )}
                                />
                            </p>
                        </div>
                    }
                    control={(handleDialogModalClose) => (
                        <div>
                            <div className="buttons">
                                <Btn
                                    label={t('setting.common.confirm')}
                                    onClick={() => toggleExpertMode(true)}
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
                    label={<div>{t('setting.expertModeOffModal.label')}</div>}
                    message={
                        <p>
                            <Trans
                                i18nKey={t('setting.expertModeOffModal.text')}
                            />
                        </p>
                    }
                    control={(handleDialogModalClose) => (
                        <div>
                            <div className="buttons">
                                <Btn
                                    label={t('setting.common.cancel')}
                                    color="secondly"
                                    border="gray"
                                    onClick={handleDialogModalClose}
                                />
                                <Btn
                                    label={t('setting.common.confirm')}
                                    onClick={() => toggleExpertMode(false)}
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
