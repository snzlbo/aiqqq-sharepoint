import type { BaseEntity } from './main'

export type PersonaStatus = 'uploading' | 'done' | 'failed'
export type ImageGenerationModelTypes = 'dall-e-3' | 'imagen-3.0-generate-002'

export interface PersonaTypes extends BaseEntity {
    name?: string
    profile_description: string
    other_description: string
    original_file: Blob
    thumb_file: Blob
    status?: PersonaStatus

    extraction_prompt?: string
    format_extraction_prompt?: string
    chat_prompt?: string
    img_gen_prompt?: string
    img_gen_model?: ImageGenerationModelTypes

    group_id?: number | null

    is_deleting: boolean
    is_creating: boolean
}

export interface CreatePersonaDto {
    name: string
    other_description: string
    profile_description?: string
    original_file?: Blob | ArrayBuffer
    thumb_file?: Blob | ArrayBuffer
    status?: PersonaStatus

    extraction_prompt?: string
    format_extraction_prompt?: string
    chat_prompt?: string
    img_gen_prompt?: string
    img_gen_model?: ImageGenerationModelTypes

    group_id?: number | null
    is_deleting?: boolean
    is_creating?: boolean
}

export interface UpdatePersonaDto extends BaseEntity {
    name?: string
    other_description?: string
    profile_description?: string
    original_file?: Blob | ArrayBuffer
    thumb_file?: Blob | ArrayBuffer
    status?: PersonaStatus

    extraction_prompt?: string
    format_extraction_prompt?: string
    chat_prompt?: string
    img_gen_prompt?: string
    img_gen_model?: ImageGenerationModelTypes

    is_deleting?: boolean
    is_creating?: boolean
    group_id?: number | null
}

export interface PersonaGroupTypes {
    id?: number | 'ungrouped'
    name?: string
    personaList: PersonaTypes[]
    setPersonaList?: (personaList: PersonaTypes[]) => void
}
