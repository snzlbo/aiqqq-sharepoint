import type { BaseEntity } from './main'

export interface ExpertMode extends BaseEntity {
    id: number
    is_enabled: boolean
    chat_prompt: string
    chat_model: string
    gemini_extract_text_prompt: string
    format_extraction_prompt: string
    img_gen_prompt: string
    img_gen_model: string
}

export interface UpdateExpertModeDto extends BaseEntity {
    id: number
    is_enabled?: boolean
    chat_prompt?: string
    chat_model?: string
    gemini_extract_text_prompt?: string
    format_extraction_prompt?: string
    img_gen_prompt?: string
    img_gen_model?: string
}
