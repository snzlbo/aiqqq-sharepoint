export type PersonaStatus = 'uploading' | 'done' | 'failed'

export interface PersonaTypes {
    id?: string
    name?: string
    age?: number //追加
    profile_description?: string
    other_description?: string
    original_file_path?: string
    thumb_file_path?: string
    created_at?: string
    extraction_prompt?: string
    format_extraction_prompt?: string
    chat_prompt?: string
    status?: PersonaStatus
    dalle_prompt?: string
}

export interface PersonaGroupTypes {
    id?: string
    name?: string
}
