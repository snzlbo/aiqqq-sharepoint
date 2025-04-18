import React, { useEffect, useState } from 'react'
import DialogModal from 'package/mock-components/DialogModal.tsx'
import Btn from 'package/mock-components/Btn.tsx'
import DropZone, {
    type UploadImageProps,
} from 'package/mock-components/DropZone.tsx'
import KeywordToggle from 'package/mock-components/KeywordToggle.tsx'
import Select from 'package/mock-components/Select.tsx'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea.tsx'

interface ImageSettingModalProps {
    isOpened: boolean
    setIsOpened: (isOpened: boolean) => void
}

const ImageSettingModal = ({
    isOpened,
    setIsOpened,
}: ImageSettingModalProps) => {
    const defaultPrompt =
        'OpenAI DALL-E画像生成のプロとなって、英語で100語以内のプロンプトを作成してください。\n##ルール\n・外見の特徴：現実感を重視し、過度に美化せず、日常的な印象や適度な個性を含めてください（例：「丸顔で目はやや小さめ」「髪はクセ毛で自然な黒色」）。'
    const [isFileMode, setIsFileMode] = useState(true)
    const [files, setFiles] = useState<UploadImageProps[]>([])
    const [prompt, setPrompt] = useState(defaultPrompt)

    useEffect(() => {
        return () => files.forEach((file) => URL.revokeObjectURL(file.preview))
    }, [files])

    return (
        <div>
            {isOpened && (
                <DialogModal
                    label={<div>プロフィール写真変更</div>}
                    message={
                        <div className="ModalProps--toggleContents">
                            <div className="toggle-switch">
                                <KeywordToggle
                                    value={isFileMode}
                                    trueOption={{
                                        label: '画像アップロード',
                                        onSelect: () => {
                                            setIsFileMode(true)
                                        },
                                    }}
                                    falseOption={{
                                        label: '再生成',
                                        onSelect: () => {
                                            setIsFileMode(false)
                                        },
                                    }}
                                />
                            </div>

                            {isFileMode ? (
                                <div className="ModalProps--dropZone">
                                    <DropZone
                                        files={files}
                                        setFiles={setFiles}
                                        dropZoneOption={{
                                            accept: {
                                                'image/png': ['.png'],
                                                'image/jpeg': ['.jpe', '.jpeg'],
                                                'image/webp': ['.webp'],
                                            },
                                            maxFiles: 1,
                                        }}
                                    />
                                    <p className="notes">
                                        形式：jpgもしくはpng
                                        <br />
                                        サイズ：XX MBまで
                                    </p>
                                </div>
                            ) : (
                                <div className="ModalProps--promptWithSettings">
                                    <div className="setting-item">
                                        <div className="text-sm">
                                            モデル選択
                                        </div>
                                        <div>
                                            <Select
                                                options={[
                                                    {
                                                        label: 'dall-e-3',
                                                        value: 'dall-e-3',
                                                        onSelect: () => {},
                                                    },
                                                    {
                                                        label: 'ダミー項目',
                                                        value: 'dummy',
                                                        onSelect: () => {},
                                                    },
                                                    {
                                                        label: 'ダミー項目2',
                                                        value: 'dummy2',
                                                        onSelect: () => {},
                                                    },
                                                ]}
                                            />
                                        </div>
                                    </div>
                                    <div className="ModalProps--promptField">
                                        <AutoResizingTextarea
                                            value={prompt}
                                            onChange={(e) => {
                                                setPrompt(e.target.value)
                                            }}
                                            minHeight={216}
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
                                </div>
                            )}
                        </div>
                    }
                    control={(handleDialogModalClose) => (
                        <div className="buttons">
                            <Btn
                                label="確定"
                                onClick={() => {
                                    handleDialogModalClose()
                                }}
                                disabled={isFileMode && files.length === 0}
                            />
                        </div>
                    )}
                    onModalClose={() => {
                        setFiles([])
                        setIsOpened(false)
                    }}
                />
            )}
        </div>
    )
}

export default ImageSettingModal
