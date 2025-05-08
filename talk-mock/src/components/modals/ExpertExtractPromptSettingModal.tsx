import React, { useState } from 'react'
import LargeModal from 'package/mock-components/LargeModal.tsx'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea.tsx'
import Btn from 'package/mock-components/Btn.tsx'
import { useTranslation } from 'react-i18next'
import CautionShape from 'package/mock-components/shapes/CautionShape.tsx'

interface ExpertExtractPromptSettingProps {
    isOpened: boolean
    setIsOpened: (isOpened: boolean) => void
}
const ExpertExtractPromptSettingModal = ({
    isOpened,
    setIsOpened,
}: ExpertExtractPromptSettingProps) => {
    const { t } = useTranslation()
    const defaultPrompt = t('dummy.expertExtractPrompt')
    const defaultFormat = t('dummy.expertExtractFormat')
    const [prompt, setPrompt] = useState(defaultPrompt)
    const [format, setFormat] = useState(defaultFormat)

    return (
        <div>
            {isOpened && (
                <LargeModal
                    title={t('extractPromptSetting.title')}
                    children={(handleLargeModalClose) => (
                        <div className="ModalProps--promptFieldGroup">
                            <p>{t('extractPromptSetting.text')}</p>
                            <p className="prompt-label">
                                {t('extractPromptSetting.prompt.label')}
                            </p>
                            <div className="ModalProps--promptField">
                                <AutoResizingTextarea
                                    value={prompt}
                                    onChange={(e) => {
                                        setPrompt(e.target.value)
                                    }}
                                    minHeight={0}
                                    maxHeight={3000}
                                    singleLine={false}
                                    modifier={'Textarea'}
                                />
                                {prompt !== defaultPrompt && (
                                    <div className="reset">
                                        <Btn
                                            size="sm"
                                            label="デフォルトプロンプトに戻す"
                                            color="secondly"
                                            border="gray"
                                            onClick={() => {
                                                setPrompt(defaultPrompt)
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                            <p className="prompt-label">
                                {t('extractPromptSetting.format.label')}
                            </p>
                            <div className="ModalProps--promptField">
                                <AutoResizingTextarea
                                    value={format}
                                    onChange={(e) => {
                                        setFormat(e.target.value)
                                    }}
                                    minHeight={400}
                                    maxHeight={3000}
                                    singleLine={false}
                                    modifier={'Textarea'}
                                />
                                {format !== defaultFormat && (
                                    <div className="reset">
                                        <Btn
                                            size="sm"
                                            label="デフォルフォーマットに戻す"
                                            color="secondly"
                                            border="gray"
                                            onClick={() => {
                                                setFormat(defaultFormat)
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="control">
                                <div className="attention">
                                    <div className="shape">
                                        <CautionShape />
                                    </div>
                                    <div>
                                        {t('common.alert.neverDisclosePrompts')}
                                    </div>
                                </div>
                                <div className="buttons">
                                    <Btn
                                        label={t('extractPromptSetting.cancel')}
                                        color="secondly"
                                        border="gray"
                                        onClick={handleLargeModalClose}
                                    />
                                    <Btn
                                        label={t('extractPromptSetting.save')}
                                        onClick={handleLargeModalClose}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    onModalClose={() => setIsOpened(false)}
                />
            )}
        </div>
    )
}

export default ExpertExtractPromptSettingModal
