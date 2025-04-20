import React, { useCallback, useEffect, useState } from 'react'
import DialogModal from 'package/mock-components/DialogModal.tsx'
import Btn from 'package/mock-components/Btn.tsx'
import DropZone, {
    type UploadImageProps,
} from 'package/mock-components/DropZone.tsx'
import SuggestForm from '@components/ui/SuggestForm.tsx'
import type { CreatePersonaDto } from '../../types/Persona.types.ts'
import {
    createPersonasFromFile,
    getPersonasFromFile,
} from 'src/server/database/logic.ts'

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
    const [importedPersonas, setImportedPersonas] = useState<
        CreatePersonaDto[]
    >([])

    const handleImport = useCallback(async (files: UploadImageProps[]) => {
        try {
            const personas: CreatePersonaDto[] = []
            for (const file of files) {
                const personasFromFile = await getPersonasFromFile(file)
                console.log(
                    '🚀 ~ handleImport ~ personasFromFile:',
                    personasFromFile
                )
                personas.push(...personasFromFile)
            }
            setImportedPersonas(personas)
        } catch (error) {
            console.error('Error importing personas:', error)
        }
    }, [])

    useEffect(() => {
        if (files.length) {
            handleImport(files)
        }
        return () => {
            files.forEach((file) => URL.revokeObjectURL(file.preview))
        }
    }, [files, handleImport])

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
                                                {importedPersonas.map(
                                                    (persona, idx) => (
                                                        <div
                                                            className="persona"
                                                            key={idx}
                                                        >
                                                            <div className="thumbnail">
                                                                <img
                                                                    src={
                                                                        persona.thumb_file &&
                                                                        URL.createObjectURL(
                                                                            persona.thumb_file as Blob
                                                                        )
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
                                    onClick={async () => {
                                        for (const file of files) {
                                            await createPersonasFromFile(file)
                                        }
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
