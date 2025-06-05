import React, { useState } from 'react'
import type { PersonaTypes } from '../types/Persona.types.ts'
import AutoResizingTextarea from 'package/mock-components/AutoResizingTextarea'
import PersonaProfile from '@components/PersonaProfile'
import ImageSettingModal from '@components/modals/ImageSettingModal'
import { useTranslation } from 'react-i18next'

interface PersonaDetailEditorProps {
    isEdit: boolean
    isDuplicate: boolean
    value?: PersonaTypes | null
    draft?: PersonaTypes | null
    setDraft: (draft: PersonaTypes) => void
}

const PersonaDetailEditor = ({
    isEdit,
    isDuplicate,
    value,
    draft,
    setDraft,
}: PersonaDetailEditorProps) => {
    const { t } = useTranslation()
    const [isImageSettingModalOpened, setIsImageSettingModalOpened] =
        useState(false)
    const splitString = (value: string = '') => {
        return value.split(/(\n)/)
    }

    return (
        <div className="h-full">
            <div className="PersonaDetailEditor">
                <div className="profile">
                    <div className="inner">
                        <div className="title">
                            <div className="label">PERSONA</div>
                            <div className="text-sm">
                                {t('personaDetail.title')}
                            </div>
                        </div>
                        <PersonaProfile
                            isEdit={isEdit}
                            isDuplicate={isDuplicate}
                            value={value}
                            draft={draft}
                            setDraft={setDraft}
                            onClickUpdateImage={() =>
                                setIsImageSettingModalOpened(true)
                            }
                        />
                    </div>
                </div>
                <div
                    className={`detail ${isEdit || isDuplicate ? 'edit' : 'default'}`}
                >
                    <div className="grid gap-6 text-sm">
                        <p className="text-grayscale-600">
                            {t('personaDetail.personaDescription.label')}
                        </p>
                        <div className="leading-[1.6]">
                            {isEdit || isDuplicate ? (
                                <div className="update">
                                    <AutoResizingTextarea
                                        value={draft?.profile_description}
                                        onChange={(e) =>
                                            setDraft({
                                                ...draft,
                                                profile_description:
                                                    e.target.value,
                                            })
                                        }
                                        minHeight={100}
                                        maxHeight={30000}
                                        modifier={''}
                                    />
                                </div>
                            ) : (
                                <div>
                                    {splitString(
                                        value?.profile_description
                                    ).map((string: string, index: number) => {
                                        return string.match(/\n/) ? (
                                            <br key={index} />
                                        ) : (
                                            <span key={index}>{string}</span>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <ImageSettingModal
                isOpened={isImageSettingModalOpened}
                setIsOpened={setIsImageSettingModalOpened}
            />
        </div>
    )
}

export default PersonaDetailEditor
