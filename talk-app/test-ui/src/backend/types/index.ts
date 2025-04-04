// Base type
interface BaseEntity {
  id: number
  created_at: string
  updated_at?: string
}

// Persona Types
export interface Persona extends BaseEntity {
  group_id?: number | null
  name: string
  profile_description: string
  other_description: string

  original_file: ArrayBuffer
  thumb_file: ArrayBuffer

  status: number
  extraction_prompt: string
  format_extraction_prompt: string
  chat_prompt: string
  img_gen_prompt: string
  img_gen_model: 'dall-e-3' | 'imagen-3.0-generate-002'
}

export interface CreatePersonaDto {
  group_id?: number | null
  name: string
  profile_description?: string
  other_description: string

  original_file?: Blob | ArrayBuffer
  thumb_file?: Blob | ArrayBuffer

  status?: number
  extraction_prompt?: string
  format_extraction_prompt?: string
  chat_prompt?: string
  img_gen_prompt?: string
  img_gen_model?: string
}

export interface UpdatePersonaDto extends BaseEntity {
  group_id?: number | null
  name?: string
  profile_description?: string
  other_description?: string

  original_file?: Blob | ArrayBuffer
  thumb_file?: Blob | ArrayBuffer

  status?: number
  extraction_prompt?: string
  format_extraction_prompt?: string
  chat_prompt?: string
  img_gen_prompt?: string
  img_gen_model?: string
}

// Persona Types
export interface Group extends BaseEntity {
  name: string
}
export interface Chatlog extends BaseEntity {
  conversation_id: string
  persona_id: string
  content: string
  prompt: string
  role: string
  model: string
  token_count: string
}

export interface SearchHistory extends BaseEntity {
  search_query: string
}

export interface PromptTemplate extends BaseEntity {
  chat_prompt: string
  gemini_extract_text_prompt: string
  format_extraction_prompt: string
}

export interface UpdatePromptTemplateDto extends BaseEntity {
  chat_prompt?: string
  gemini_extract_text_prompt?: string
  format_extraction_prompt?: string
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// API Function Types
export interface CrudOperations<T, CreateDto, UpdateDto> {
  create: (data: CreateDto) => Promise<ApiResponse<T>>
  findAll: () => Promise<ApiResponse<T[]>>
  findOne: (id: number) => Promise<ApiResponse<T>>
  update: (id: number, data: UpdateDto) => Promise<ApiResponse<T>>
  delete: (id: number) => Promise<ApiResponse<void>>
}

// Specific API Types
export type PersonaApi = CrudOperations<
  Persona,
  CreatePersonaDto,
  UpdatePersonaDto
>

// Query Parameters Types
export interface PaginationParams {
  page?: number
  limit?: number
}

export interface PersonaQueryParams extends PaginationParams {
  id: string
}


// types.ts
export interface ChatLog {
  id: number;
  persona_id: string;
  created_at: string;
  updated_at?: string;
  conversation_id: string;
  content: string;
  prompt: string;
  role: string;
  model: string;
  token_count?: string;
}

export interface CreateChatLogDto {
  persona_id: string;
  conversation_id: string;
  content: string;
  prompt: string;
  role: string;
  model: string;
  token_count?: string;
}

export interface UpdateChatLogDto {
  content?: string;
  prompt?: string;
  role?: string;
  model?: string;
  token_count?: string;
  updated_at?: string;
}

export interface Group {
  id?: number
  name: string
  created_date?: string
  updated_at?: string
}

export interface CreatePersonaDto extends Omit<Persona, 'id' | 'created_date' | 'updated_at'> {}
export interface UpdatePersonaDto extends Partial<CreatePersonaDto> {}

export interface GroupedPersonas {
  [groupId: string]: {
    groupName: string
    personas: Persona[]
  }
}