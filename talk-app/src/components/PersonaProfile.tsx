import React from 'react'
import type { CreatePersonaDto, PersonaTypes } from '../types/Persona.types.ts'
import LoadingDotShape from 'flash-mock/src/components/shapes/LoadingDotsShape'
import PenShape from '@components/shapes/PenShape'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea'
import PersonaPlaceholder from '@assets/images/persona-placeholder.webp'

interface PersonaProfileProps {
    isEdit: boolean
    isDuplicate: boolean
    isGenerating?: boolean
    value?: PersonaTypes | null
    draft?: CreatePersonaDto | null
    setDraft: (draft: PersonaTypes) => void
    onClickUpdateImage: () => void
}

const PersonaProfile = ({
    isEdit,
    isDuplicate,
    isGenerating = false,
    value,
    draft,
    setDraft,
    onClickUpdateImage,
}: PersonaProfileProps) => {
    return (
        <div className="PersonaProfile">
            <div className="grid gap-5">
                {draft ? (
                    isEdit || isDuplicate ? (
                        <div className="image">
                            <img
                                loading="lazy"
                                src={
                                    draft?.thumb_file &&
                                    URL.createObjectURL(draft.thumb_file)
                                }
                                width={960}
                                height={960}
                                alt=""
                            />
                            <button
                                className="update update--image"
                                onClick={onClickUpdateImage}
                            >
                                <PenShape />
                            </button>
                        </div>
                    ) : (
                        <div className="image">
                            <img
                                loading="lazy"
                                src={
                                    value?.thumb_file &&
                                    URL.createObjectURL(value.thumb_file)
                                }
                                width={960}
                                height={960}
                                alt=""
                            />
                        </div>
                    )
                ) : (
                    <div
                        className={`image ${isGenerating ? 'image--generating' : ''}`}
                    >
                        <img
                            loading="lazy"
                            src={PersonaPlaceholder.src}
                            width={PersonaPlaceholder.width}
                            height={PersonaPlaceholder.height}
                            alt=""
                        />
                        <div className="dot">
                            <LoadingDotShape />
                        </div>
                    </div>
                )}
                {draft ? (
                    isEdit || isDuplicate ? (
                        <div className="grid gap-3">
                            <div className="update text-sm">
                                <input
                                    type="text"
                                    value={draft?.name}
                                    onChange={(e) =>
                                        setDraft({
                                            ...draft,
                                            name: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="update">
                                <AutoResizingTextarea
                                    value={draft?.other_description}
                                    onChange={(e) =>
                                        setDraft({
                                            ...draft,
                                            other_description: e.target.value,
                                        })
                                    }
                                    minHeight={73}
                                    maxHeight={222}
                                    singleLine={false}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            <div className="text-sm">{value?.name}</div>
                            <div>{value?.other_description}</div>
                        </div>
                    )
                ) : (
                    <div
                        className={`grid gap-6 ${isGenerating ? 'generating--wave' : ''}`}
                    >
                        <div className="grid gap-[18px] text-sm">
                            <div className="blinking-skeleton h-[1em]"></div>
                            <div className="blinking-skeleton h-[1em] w-[40%]"></div>
                        </div>
                        <div className="grid gap-[18px] text-sm">
                            <div className="blinking-skeleton h-[1em]"></div>
                            <div className="blinking-skeleton h-[1em] w-[40%]"></div>
                        </div>
                    </div>
                )}

                {draft &&
                    (isEdit || isDuplicate ? (
                        <div className="group">
                            <div className="text-grayscale-600">グループ</div>
                            <div className="update">
                                <input
                                    type="text"
                                    value={draft?.group}
                                    onChange={(e) =>
                                        setDraft({
                                            ...draft,
                                            group: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <div>{value?.group}</div>
                    ))}
            </div>
        </div>
    )
}

export default PersonaProfile
