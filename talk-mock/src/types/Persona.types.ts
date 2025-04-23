export type PersonaStatus = 'uploading' | 'done' | 'failed'

export interface PersonaTypes {
    id?: string
    name?: string
    profile_description?: string
    other_description?: string
    original_file_path?: string
    thumb_file_path?: string
    created_at?: string
    extraction_prompt?: string
    format_extraction_prompt?: string
    chat_prompt?: string
    status?: PersonaStatus
    img_gen_prompt?: string
    group_id?: string
    group?: string
    is_deleting?: boolean
    is_creating?: boolean
    onDelete?: () => void
    onCreated?: (id: string) => void
}

export interface PersonaGroupTypes {
    id?: string
    name?: string
    personaList: PersonaTypes[]
    setPersonaList?: (personaList: PersonaTypes[]) => void
}
