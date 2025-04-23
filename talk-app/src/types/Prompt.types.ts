import type { BaseEntity } from './main'

export interface PromptTemplate extends BaseEntity {
    chat_prompt: string
    gemini_extract_text_prompt: string
    format_extraction_prompt: string
    img_gen_prompt: string
}

export interface UpdatePromptTemplateDto extends BaseEntity {
    chat_prompt?: string
    gemini_extract_text_prompt?: string
    format_extraction_prompt?: string
    img_gen_prompt?: string
}
