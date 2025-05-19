import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import {
    homeOpened,
    homePositionShift,
    settingOpened,
    faqOpened,
    additionalKeywordsInput,
} from '@store/store.ts'
import LargeModal from 'package/mock-components/LargeModal'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea'
import Btn from 'package/mock-components/Btn'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import Select from 'package/mock-components/Select'
import Toggle from 'package/mock-components/Toggle.tsx'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'
import DialogModal from 'package/mock-components/DialogModal.tsx'
import { deleteAllGenerations } from '@backend/database/generation'
import { useTheme } from '@hooks/useTheme'
import {
  updateLastDataIdeaModel as setIdeaModel,
  updateLastDataLanguage as setLanguage,
  updateLastDataImageModel as setImageModel,
  getLastPromptTemplate,
  updateLastDataIdeaPrompt,
  updateLastDataImagePrompt,
  resetSettings
} from "@backend/database/prompt.ts";
import type { IdeaImageModelType, IdeaModelType, PromptTemplate } from '@backend/types'
import { deleteAllNotPinnedBanners } from '@backend/database/pin'
import { countBanner, countPinnedBanner, deleteAllBanners } from '@backend/database/banner'
import { checkPassword } from '@backend/utils/expertMode'
import { defaultPrompt } from "@backend/static/defaultPrompt"
import { TALK_URL } from 'astro:env/client'
import { Trans, useTranslation } from 'react-i18next'
import CautionShape from 'package/mock-components/shapes/CautionShape'

const SettingScreen = () => {
    const { t, i18n } = useTranslation()
    const settingRef = useRef<HTMLDivElement>(null)
    const [isExpertModeOnModalOpened, setIsExpertModeOnModalOpened] =
        useState(false)
    const [isExpertModeOffModalOpened, setIsExpertModeOffModalOpened] =
        useState(false)
    const [isDeleteModalOpened, setIsDeleteModalOpened] =
        useState(false)
    const [isLogoutModalOpened, setIsLogoutModalOpened] =
        useState(false)
    const [isEditPromptOpened, setIsEditPromptOpened] =
        useState(false)
    const [isEditImagePromptOpened, setIsEditImagePromptOpened] =
        useState(false)
    const [ideaPrompt, setIdeaPrompt] = useState('')
    const [imageIdeaPrompt, setImageIdeaPrompt] = useState('')
    const [defaultPromptTemplate, setDefaultPromptTemplate] = useState<PromptTemplate | null>()

    const [deleteModalStatus, setDeleteModalStatus] =
        useState<string | null>(null);
    const [bannerNumber, setBannerNumber] =
        useState<number>(0);

    const [expertModePassword, setExpertModePassword] = useState('')
    const [errorMessage, setErrorMessage] = useState("")
    const [selectedModel, setSelectedModelState] = useState<IdeaModelType | undefined>(undefined);
    const [selectedLanguage, setSelectedLanguageState] = useState<string | undefined>(undefined);
    const [selectedImage, setSelectedImageState] = useState<IdeaImageModelType | undefined>(undefined);
    const isSettingOpened = useStore(settingOpened)

    useEffect(() => {
        getLastPromptTemplate().then(settings => {
            setSelectedModelState(settings.idea_model)
            setSelectedImageState(settings.image_model)
            setSelectedLanguageState(settings.language)
            setIdeaPrompt(settings.idea_prompt)
            setImageIdeaPrompt(settings.image_prompt)
            setDefaultPromptTemplate(settings)
        });;
    }, [isSettingOpened, isEditPromptOpened, isEditImagePromptOpened]);

    useEffect(() => {
        const storedPassword = localStorage.getItem('expertModePassword');
        if (storedPassword) {
            if (!checkPassword(storedPassword)) {
                localStorage.removeItem('expertModePassword');
            } else {
                setExpertMode(true)
            }
        }
    }, []);

    const modelOptions = [
        {
            label: "GPT-4o",
            value: "gpt-4o",
            onSelect: () => {
                setSelectedModelState("gpt-4o");
                setIdeaModel({ idea_model: "gpt-4o" })
            },
        },
        {
            label: "GPT-4o mini",
            value: "gpt-4o-mini",
            onSelect: () => {
                setSelectedModelState("gpt-4o-mini");
                setIdeaModel({ idea_model: "gpt-4o-mini" });
            },
        },
        {
            label: "Gemini 2.5 Flash",
            value: "gemini-2.5-flash-preview-04-17",
            onSelect: () => {
                setSelectedModelState("gemini-2.5-flash-preview-04-17");
                setIdeaModel({ idea_model: "gemini-2.5-flash-preview-04-17" });
            },
        },
        {
            label: "Gemini 2.0 Flash",
            value: "gemini-2.0-flash-001",
            onSelect: () => {
                setSelectedModelState("gemini-2.0-flash-001");
                setIdeaModel({ idea_model: "gemini-2.0-flash-001" });
            },
        },
    ];

    const languageOptions = [
        {
            label: t("setting.language.options.ja"),
            value: "ja",
            onSelect: () => {
                i18n.changeLanguage("ja")
                setSelectedLanguageState("ja");
                setLanguage({ language: "ja" });
                additionalKeywordsInput.set([]);
            },
        },
        {
            label: t("setting.language.options.en"),
            value: "en",
            onSelect: () => {
                i18n.changeLanguage("en")
                setSelectedLanguageState("en");
                setLanguage({ language: "en" });
                additionalKeywordsInput.set([]);
            },
        },
    ];

    const imageOptions = [
        {
            label: "DALL·E 3",
            value: "dall-e-3",
            onSelect: () => {
                setSelectedImageState("dall-e-3");
                setImageModel({ image_model: "dall-e-3" });
            },
        },
        {
            label: "DALL·E 2",
            value: "dall-e-2",
            onSelect: () => {
                setSelectedImageState("dall-e-2");
                setImageModel({ image_model: "dall-e-2" });
            },
        },
        {
            label: "Imagen 3",
            value: "imagen-3",
            onSelect: () => {
                setSelectedImageState("imagen-3");
                setImageModel({ image_model: "imagen-3" });
            },
        },
    ];

    const [expertMode, setExpertMode] = useState(false)
    const { loadGenerations } = useTheme()
    

    const onBeforeClose = () => {
        useCrossFadeOutSetting(settingRef, homePositionShift)
        if (!faqOpened.get()) {
            homeOpened.set(true)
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

    const handleDelete = async (status: string) => {
        let bannerNumber = await countBanner()
        const pinnedBannerNumber = await countPinnedBanner()
        if (status === "all") {
            setBannerNumber(bannerNumber)
            return
        } else if (status === "except_bookmarks") {
            bannerNumber = bannerNumber - pinnedBannerNumber
            setBannerNumber(bannerNumber)
            return
        }
        setBannerNumber(pinnedBannerNumber)
    }

    const handleDeleteAllBanners = async () => {
        await deleteAllGenerations()
        await deleteAllBanners()
        setIsDeleteModalOpened(false)
        await loadGenerations()
    }

    const handleDeleteExceptBookmark = async () => {
        await deleteAllNotPinnedBanners()
        setIsDeleteModalOpened(false)
        await loadGenerations()
    }

    const logout = () => {
        window.location.href = 'https://esq365.sharepoint.com/sites/dd-AIQQQ-dev/_layouts/closeConnection.aspx?loginasanotheruser=true';
    }

    const handleTalkUrl = () => {
        window.open(TALK_URL, '_blank');
    }

    const handleLogin = async () => {
        const statePassword = await checkPassword(expertModePassword)

        if (statePassword) {
            localStorage.setItem('expertModePassword', expertModePassword);
            setExpertMode(true)
            setErrorMessage("");
            setIsExpertModeOnModalOpened(false)
        } else {
            setErrorMessage(t('setting.expertMode.errorMessage'));
        }
        setExpertModePassword("")
    }

    const removePassword = async () => {
        setExpertMode(false)
        const storedPassword = localStorage.getItem('expertModePassword');
        if (storedPassword) {
            localStorage.removeItem('expertModePassword');
        }

        await resetSettings()
        getLastPromptTemplate().then(settings => {
            setSelectedModelState(settings.idea_model)
            setSelectedImageState(settings.image_model)
            setSelectedLanguageState(settings.language)
        });;
        
    }

    const revertIdeaDefaultPrompt = async () => {
        setIdeaPrompt(defaultPrompt.idea_prompt);
        // await updateLastDataIdeaPrompt({ idea_prompt: defaultPrompt.idea_prompt })
    }

    const revertImageDefaultPrompt = async () => {
        setImageIdeaPrompt(defaultPrompt.image_prompt);
        // await updateLastDataImagePrompt({ image_prompt: defaultPrompt.image_prompt })
    }

    const saveIdeaPrompt = async () => {
        await updateLastDataIdeaPrompt({ idea_prompt: ideaPrompt })
        setIsEditPromptOpened(false)
    }

    const saveImagePrompt = async () => {
        await updateLastDataImagePrompt({ image_prompt: imageIdeaPrompt })
        setIsEditImagePromptOpened(false)
    }

    return (
        <div>
            {isSettingOpened && (
                <div
                    ref={settingRef}
                    className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'}`}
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
                                            <Select options={languageOptions} defaultValue={t(`setting.language.options.${selectedLanguage}`)} />
                                        </div>
                                    </li>
                                    <li className="item">
                                        <div>
                                            {t('setting.DeleteAllIdeas.label')}
                                        </div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label={t(
                                                    'setting.DeleteAllIdeas.button.label'
                                                )}
                                                color="secondly"
                                                border="gray"
                                                onClick={() => {
                                                    handleDelete("")
                                                    setDeleteModalStatus(null)
                                                    setIsDeleteModalOpened(true)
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
                                                {!expertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.expertMode.notes'
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                <Toggle
                                                    value={expertMode}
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
                                        {t('setting.ideaGeneration.label')}
                                    </h3>
                                    <ul className="TermList">
                                        <li className="item">
                                            <div>
                                                {t(
                                                    'setting.defaultLanguageModel.label'
                                                )}
                                            </div>
                                            <div>
                                                {expertMode && (<Select options={modelOptions} defaultValue={selectedModel} disabled={!expertMode} />)}
                                            </div>
                                        </li>
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <p>
                                                    {t(
                                                        'setting.ideaGenerationPrompt.label'
                                                    )}
                                                </p>
                                                {!expertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.ideaGenerationPrompt.notes'
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div>

                                                {expertMode && (<Btn
                                                    size="sm"
                                                    label={t('setting.common.edit')}
                                                    color="secondly"
                                                    border="gray"
                                                    disabled={!expertMode}
                                                    onClick={() => {
                                                        setIsEditPromptOpened(true)
                                                    }}
                                                />)}
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="heading">
                                        {t('setting.imageGeneration.label')}
                                    </h3>
                                    <ul className="TermList">
                                        <li className="item">
                                            <div>
                                                {t(
                                                    'setting.defaultImageGenerationModel.label'
                                                )}
                                            </div>
                                            <div>
                                                {expertMode && (<Select options={imageOptions} defaultValue={selectedImage} disabled={!expertMode} />)}
                                            </div>
                                        </li>
                                        <li className="item">
                                            <div className="grid gap-1">
                                                <p>
                                                    {t(
                                                        'setting.imageGenerationPrompt.label'
                                                    )}
                                                </p>
                                                {!expertMode && (
                                                    <p className="text-[13px] leading-[1.6] text-grayscale-600">
                                                        {t(
                                                            'setting.imageGenerationPrompt.notes'
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                {expertMode && (<Btn
                                                    size="sm"
                                                    label={t('setting.common.edit')}
                                                    color="secondly"
                                                    border="gray"
                                                    disabled={!expertMode}
                                                    onClick={() => {
                                                        setIsEditImagePromptOpened(true)
                                                    }}
                                                />)}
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
                                                    'setting.openAIQQQTALK.label'
                                                )}
                                            </div>
                                            <p className="text-xs leading-[1.6] text-grayscale-600">
                                                {t(
                                                    'setting.openAIQQQTALK.notes'
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <Btn
                                                size="sm"
                                                label="AIQQQ TALK"
                                                color="secondly"
                                                border="gray"
                                                onClick={handleTalkUrl}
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
                                onClick={() => {setIsLogoutModalOpened(true)}}
                            />
                        </div>
                    </div>

                    <button
                        className="IconBtn close"
                        onClick={handleClose}
                    >
                        <LargeCrossShape />
                    </button>
                </div>
            )}

            {isDeleteModalOpened && (
                <DialogModal
                label={<div>{t('setting.deleteModal.areYouSureToDelete')}</div>}
                message={
                    <div>
                        {deleteModalStatus === null ? (
                            <div>
                                <p>{t('setting.deleteModal.bookmarkedIdeasIncluded1')}{bannerNumber}{t('setting.deleteModal.bookmarkedIdeasIncluded2')}</p>
                                <p>{t('setting.deleteModal.deleteTheseToo')}</p>
                            </div>
                        ) : (
                            <div>
                                <p>{t('setting.deleteModal.deleteAllIdeas1')}{bannerNumber}{t('setting.deleteModal.deleteAllIdeas2')}</p>
                                <p>{t('setting.deleteModal.deletedIdeasCannotBeRestored')}</p>
                            </div>
                        )}

                    </div>
                }
                control={(handleDialogModalClose) => (
                    <div>
                        {deleteModalStatus === null ? (
                            <div className="buttons flex-col items-center">
                                <Btn
                                    label={t('setting.deleteModal.deleteExceptBookmarks')}
                                    onClick={() => {
                                        handleDelete("except_bookmarks")
                                        setDeleteModalStatus("except_bookmarks")
                                    }}
                                />
                                <Btn
                                    label={t('setting.deleteModal.deleteAllIncludingBookmarks')}
                                    onClick={() => {
                                        handleDelete("all")
                                        setDeleteModalStatus("all")
                                    }}
                                    />
                            </div>
                        ) : <div className="buttons flex-col items-center">
                                {deleteModalStatus === "except_bookmarks" && (<Btn
                                    label={t('setting.deleteModal.deleteExceptBookmarks')}
                                    onClick={handleDeleteExceptBookmark}
                                />)}
                                {deleteModalStatus === "all" && (<Btn
                                    label={t('setting.deleteModal.deleteAllIncludingBookmarks')}
                                    onClick={handleDeleteAllBanners}
                                    />)}
                            </div>
                        }
                    </div>
                )}
                onModalClose={() => {
                    setIsDeleteModalOpened(false)
                }}
            />)}

            {isLogoutModalOpened && (
                <DialogModal
                label={<div>{t('setting.deleteModal.areYouSureToLogout')}</div>}
                message={
                    <div>
                        <p>{t('setting.deleteModal.logoutOfAllOktaServices')}</p>
                        <p>{t('setting.deleteModal.isThatOkay')}</p>
                    </div>
                }
                control={() => (
                    <div className="buttons">
                        <Btn
                            label={t('setting.logout.cancel')}
                            color="gray"
                            onClick={() => {
                                setIsLogoutModalOpened(false)
                            }}
                        />
                        <Btn
                            label={t('setting.logout.confirm')}
                            onClick={() => {
                                logout()
                            }}
                            />
                    </div>
                )}
                onModalClose={() => {
                    setIsLogoutModalOpened(false)
                }}
            />)}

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
                                        setErrorMessage("");
                                    }}
                                />
                            </div>
                            {errorMessage && (
                                <p style={{ color: "red" }}>{errorMessage}</p>
                            )}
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
                                    onClick={() => {
                                        handleLogin()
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
                                    color="gray"
                                    onClick={handleDialogModalClose}
                                />
                                <Btn
                                    label={t('setting.common.confirm')}
                                    onClick={() => {
                                        removePassword()
                                        handleDialogModalClose()
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    onModalClose={() => {
                        setIsExpertModeOffModalOpened(false)
                    }}
                />
            )}

            {isEditPromptOpened && (
                <LargeModal
                    title={t('setting.editPrompt.ideaPromptEdit')}
                    children={(handleLargeModalClose) => (
                        <div>
                            <div className="ModalProps--promptFieldGroup">
                                <div className="ModalProps--promptField">
                                    <AutoResizingTextarea
                                        value={ideaPrompt}
                                        onChange={(e) => {
                                            setIdeaPrompt(e.target.value)
                                        }}
                                        minHeight={0} //220
                                        maxHeight={3000}
                                        singleLine={false}
                                        modifier={'Textarea pb-16'}
                                    />
                                    {ideaPrompt !==
                                        defaultPrompt.idea_prompt && (
                                        <div className="reset">
                                            <Btn
                                                size="sm"
                                                label={t('setting.editPrompt.revertToDefaultPrompt')}
                                                color="secondly"
                                                border="gray"
                                                onClick={() => {
                                                    revertIdeaDefaultPrompt()
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="control">
                                <div className="attention">
                                    <div className="shape">
                                        <CautionShape />
                                    </div>
                                    <div>
                                        {t(
                                            'common.alert.neverDisclosePrompts'
                                        )}
                                    </div>
                                </div>
                                <div className="buttons">
                                    <Btn
                                        label={t('setting.editPrompt.cancel')}
                                        color="secondly"
                                        border="gray"
                                        onClick={() => {
                                            setIsEditPromptOpened(false)
                                        }}
                                    />
                                    <Btn
                                        label={t('setting.editPrompt.save')}
                                        disabled={ideaPrompt === defaultPromptTemplate?.idea_prompt}
                                        onClick={saveIdeaPrompt}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    onModalClose={() => {
                        setIsEditPromptOpened(false)
                    }}
                />
            )}
            {isEditImagePromptOpened && (
                <LargeModal
                    title={t('setting.editPrompt.imagePromptEdit')}
                    children={(handleLargeModalClose) => (
                        <div>
                            <div className="ModalProps--promptFieldGroup">
                                <div className="ModalProps--promptField">
                                    <AutoResizingTextarea
                                        value={imageIdeaPrompt}
                                        onChange={(e) => {
                                            setImageIdeaPrompt(e.target.value)
                                        }}
                                        minHeight={0} //220
                                        maxHeight={3000}
                                        singleLine={false}
                                        modifier={'Textarea pb-16'}
                                    />
                                    {imageIdeaPrompt !==
                                        defaultPrompt.image_prompt && (
                                        <div className="reset">
                                            <Btn
                                                size="sm"
                                                label={t('setting.editPrompt.revertToDefaultPrompt')}
                                                color="secondly"
                                                border="gray"
                                                onClick={() => {
                                                    revertImageDefaultPrompt()
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="control">
                                <div className="attention">
                                    <div className="shape">
                                        <CautionShape />
                                    </div>
                                    <div>
                                        {t(
                                            'common.alert.neverDisclosePrompts'
                                        )}
                                    </div>
                                </div>
                                <div className="buttons">
                                    <Btn
                                        label={t('setting.editPrompt.cancel')}
                                        color="secondly"
                                        border="gray"
                                        onClick={() => {
                                            setIsEditImagePromptOpened(false)
                                        }}
                                    />
                                    <Btn
                                        label={t('setting.editPrompt.save')}
                                        disabled={imageIdeaPrompt === defaultPromptTemplate?.image_prompt}
                                        onClick={saveImagePrompt}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    onModalClose={() => {
                        setIsEditImagePromptOpened(false)
                    }}
                />
            )}
        </div>
    )
}

export default SettingScreen