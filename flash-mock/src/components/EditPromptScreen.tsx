import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import { homePositionShift, settingOpened, editPromptOpened, homeOpened } from '@store/store.ts'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'
import Btn from 'package/mock-components/Btn'
import {
  updateLastDataIdeaPrompt,
  getLastPromptTemplate
} from "@backend/database/prompt.ts";
import { defaultPrompt } from "@backend/static/defaultPrompt"
import ArrowShape from 'package/mock-components/shapes/ArrowShape'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import { useTranslation } from 'react-i18next'

const getRowsFromHeight = (height: number): number => {
  return Math.max(2, Math.min(20, Math.floor(height / 60)));
};

const editPromptScreen = () => {
    const { t } = useTranslation()
    const editPromptRef = useRef<HTMLDivElement>(null)
    const isEditPromptOpened = useStore(editPromptOpened)
    const [ideaPrompt, setIdeaPrompt] = useState('')

    useEffect(() => {
        getLastPromptTemplate().then(settings => {
            setIdeaPrompt(settings.idea_prompt)
        });;
    }, [isEditPromptOpened]);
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
        useCrossFadeOutSetting(editPromptRef, homePositionShift)
        window.scrollTo(0, 0)
    }

    const onClose = () => {
        editPromptOpened.set(false)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)


    const save = async () => {
        await updateLastDataIdeaPrompt({ idea_prompt: ideaPrompt })
        handleModalClose('setting')
    }

    const revertDefaultPrompt = async () => {
        setIdeaPrompt(defaultPrompt.idea_prompt);
        await updateLastDataIdeaPrompt({ idea_prompt: defaultPrompt.idea_prompt })

    }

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
            {isEditPromptOpened && (
                <div
                    ref={editPromptRef}
                    className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'} scroll-gutter`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <div className="inner">
                        <div className="grid">
                            <div className="grid gap-10 text-center mb-16">
                                <h2 className="title">{t('setting.editPrompt.ideaPromptEdit')}</h2>
                                <p>{t('setting.editPrompt.ideaPromptCustomInfo')}</p>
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

export default editPromptScreen
