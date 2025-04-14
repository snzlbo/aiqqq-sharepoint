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
                        <div className="grid gap-8">
                            {!isLoaded ? (
                                <div className="grid gap-3">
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
                                    <p className="text-[13px]">
                                        アップロードできるファイル形式：json
                                    </p>
                                </div>
                            ) : (
                                <div className="grid gap-10">
                                    <div className="grid gap-7">
                                        <p className="text-left">
                                            ●●人のペルソナデータが見つかりました。
                                        </p>
                                        <div className="overflow-auto max-h-[319px]">
                                            <div className="grid gap-3">
                                                {CombineDummyPersonaData.map(
                                                    (persona) => (
                                                        <div className="grid grid-cols-[48px,1fr] items-center gap-4 text-left">
                                                            <div className="rounded-2xl overflow-hidden">
                                                                <img
                                                                    className="scale-[1.5] origin-top"
                                                                    src={
                                                                        persona.original_file_path
                                                                    }
                                                                    loading="lazy"
                                                                    width="48"
                                                                    height="48"
                                                                    alt=""
                                                                />
                                                            </div>
                                                            <div className="grid gap-[2px]">
                                                                <div className="text-sm whitespace-nowrap text-ellipsis overflow-hidden">
                                                                    {
                                                                        persona.name
                                                                    }
                                                                </div>
                                                                <div className="text-[13px] whitespace-nowrap text-ellipsis overflow-hidden">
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
                                    <div className="grid gap-4">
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
                        <div className="flex justify-center gap-3">
                            {files.length !== 0 && !isLoaded && (
                                <Btn
                                    label="確定"
                                    onClick={() => setIsLoaded(true)}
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
