import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import { homePositionShift, settingOpened, editImagePromptOpened, homeOpened } from '@store/store.ts'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'
import Btn from 'package/mock-components/Btn'
import {
  updateLastDataImagePrompt,
  getLastPromptTemplate
} from "@backend/database/prompt.ts";
import { defaultPrompt } from "@backend/static/defaultPrompt"
import ArrowShape from 'package/mock-components/shapes/ArrowShape'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import { useTranslation } from 'react-i18next'

const getRowsFromHeight = (height: number): number => {
  return Math.max(2, Math.min(20, Math.floor(height / 60)));
};

const editImagePromptScreen = () => {
    const { t } = useTranslation()
    const editImagePromptRef = useRef<HTMLDivElement>(null)
    const isEditImagePromptOpened = useStore(editImagePromptOpened)
    const [ideaPrompt, setIdeaPrompt] = useState('')

    useEffect(() => {
        getLastPromptTemplate().then(settings => {
            setIdeaPrompt(settings.image_prompt)
        });;
    }, [isEditImagePromptOpened]);
    const [rows, setRows] = useState<number>(getRowsFromHeight(window.innerHeight) + 10);

    useEffect(() => {
        const handleResize = () => {
            setRows(getRowsFromHeight(window.innerHeight));
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        setIdeaPrompt(e.target.value);
    };

    const onBeforeClose = () => {
        useCrossFadeOutSetting(editImagePromptRef, homePositionShift)
        window.scrollTo(0, 0)
    }

    const onClose = () => {
        editImagePromptOpened.set(false)
    }

    const save = async () => {
        await updateLastDataImagePrompt({ image_prompt: ideaPrompt })
        handleModalClose('setting')
    }

    const revertDefaultPrompt = async () => {
        setIdeaPrompt(defaultPrompt.image_prompt);
        await updateLastDataImagePrompt({ image_prompt: defaultPrompt.idea_prompt })

    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    const handleModalClose = (dist: 'setting' | 'home') => {
        switch (dist) {
            case 'setting':
                settingOpened.set(true)
                break
            default:
                homeOpened.set(true)
                break
        }
        handleClose()
    }
        

    return (
        <div>
            {isEditImagePromptOpened && (
                <div
                    ref={editImagePromptRef}
                    className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'} scroll-gutter`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <div className="inner">
                        <div className="grid">
                            <div className="grid gap-10 text-center mb-16">
                                <h2 className="title">{t('setting.editPrompt.imagePromptEdit')}</h2>
                                <p>{t('setting.editPrompt.imagePromptEditDescription')}</p>
                            </div>
                            <div className="relative mb-8">
                                <textarea
                                    className="TextField"
                                    value={ideaPrompt}
                                    rows={rows}
                                    onChange={handleChange}
                                />
                                <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                                    <Btn
                                        label={t('setting.editPrompt.revertToDefaultPrompt')}
                                        onClick={() => {
                                            revertDefaultPrompt()
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-center gap-4">
                                <Btn
                                    label={t('setting.editPrompt.cancel')}
                                    color="gray"
                                    onClick={() => {
                                        handleModalClose('setting')
                                    }}
                                />
                                <Btn
                                    label={t('setting.editPrompt.save')}
                                    onClick={() => {
                                        save()
                                    }}
                                />
                            </div>
                        </div>
                        <button
                            className="IconBtn back"
                            onClick={() => handleModalClose('setting')}
                        >
                            <ArrowShape />
                        </button>

                        <button
                            className="IconBtn close"
                            onClick={() => handleModalClose('home')}
                        >
                            <LargeCrossShape />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default editImagePromptScreen
