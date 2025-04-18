import React, { useEffect, useState } from 'react'
import DialogModal from 'package/mock-components/DialogModal.tsx'
import Btn from 'package/mock-components/Btn.tsx'
import DropZone, {
    type UploadImageProps,
} from 'package/mock-components/DropZone.tsx'
import SuggestForm from '@components/ui/SuggestForm.tsx'
import { CombineDummyPersonaData } from '@data/persona.data.ts'

interface PersonaImportModalProps {
    isOpened: boolean
    setIsOpened: (isOpened: boolean) => void
    personaGroupsStrings: string[]
}

const PersonaImportModal = ({
    isOpened,
    setIsOpened,
    personaGroupsStrings,
}: PersonaImportModalProps) => {
    const [isLoaded, setIsLoaded] = useState(false)
    const [files, setFiles] = useState<UploadImageProps[]>([])

    useEffect(() => {
        return () => files.forEach((file) => URL.revokeObjectURL(file.preview))
    }, [files])

    return (
        <div>
            {isOpened && (
                <DialogModal
                    label={<div>ペルソナデータをインポートする</div>}
                    message={
                        <div className="ModalProps--personaImport">
                            {!isLoaded ? (
                                <div className="upload-step">
                                    <DropZone
                                        files={files}
                                        setFiles={setFiles}
                                        dropZoneOption={{
                                            accept: {
                                                'application/json': ['.json'],
                                            },
                                            maxFiles: 1,
                                        }}
                                        preview={false}
                                    />
                                    <p className="notes">
                                        アップロードできるファイル形式：json
                                    </p>
                                </div>
                            ) : (
                                <div className="import-step">
                                    <div className="top">
                                        <p className="text-left">
                                            ●●人のペルソナデータが見つかりました。
                                        </p>
                                        <div className="personas">
                                            <div className="list">
                                                {CombineDummyPersonaData.map(
                                                    (persona) => (
                                                        <div className="persona">
                                                            <div className="thumbnail">
                                                                <img
                                                                    src={
                                                                        persona.original_file_path
                                                                    }
                                                                    loading="lazy"
                                                                    width="48"
                                                                    height="48"
                                                                    alt=""
                                                                />
                                                            </div>
                                                            <div className="texts">
                                                                <div className="name">
                                                                    {
                                                                        persona.name
                                                                    }
                                                                </div>
                                                                <div className="other">
                                                                    {
                                                                        persona.other_description
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bottom">
                                        <p className="text-left">
                                            所属させるグループ名を指定してください。
                                        </p>
                                        <SuggestForm
                                            onChange={() => {}}
                                            onFocus={() => {}}
                                            suggestWords={personaGroupsStrings}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    }
                    control={(handleDialogModalClose) => (
                        <div className="buttons">
                            {!isLoaded && (
                                <Btn
                                    label="確定"
                                    onClick={() => setIsLoaded(true)}
                                    disabled={files.length === 0}
                                />
                            )}
                            {isLoaded && (
                                <Btn
                                    label="戻る"
                                    color="gray"
                                    onClick={() => setIsLoaded(false)}
                                />
                            )}
                            {isLoaded && (
                                <Btn
                                    label="インポート"
                                    onClick={() => {
                                        handleDialogModalClose()
                                    }}
                                />
                            )}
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

export default PersonaImportModal
