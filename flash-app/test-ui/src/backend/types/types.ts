// Base type
interface BaseEntity {
  id: number;
  created_date: string;
}

// Generation Types
export interface Generation extends BaseEntity {
  theme: string;
  keywords: string[];
  idea_prompt: string;
  error_message: string;
}

export interface CreateGenerationDto {
  theme: string;
  keywords: string[];
  idea_prompt: string;
  error_message?: string;
  created_date?: string;
}

export interface UpdateGenerationDto {
  theme?: string;
  keywords?: string[];
  error_message?: string;
}

// Banner Types
export interface Banner extends BaseEntity {
  generation_id: number;
  name: string;
  description: string;
  idea_prompt: string;
  image_prompt: string;
  score: string;
  image_file: ArrayBuffer | Blob | null;
  updated_date: string;
}

export interface CreateBannerDto {
  generation_id: number;
  name: string;
  description: string;
  idea_prompt: string;
  image_prompt: string;
  score: string;
  image_file?: Blob | ArrayBuffer | null;
}
export interface UpdateBannerDto {
  name?: string;
  description?: string;
  idea_prompt?: string;
  image_prompt?: string;
  score?: string;
  image_file?: Blob | ArrayBuffer | null;
}

// Pin Types
export interface Pin extends BaseEntity {
  banner_id: number;
}

export interface CreatePinDto {
  banner_id: number;
}

export interface UpdatePinDto {
  banner_id: number;
}
export interface UnPinDto {
  pin_id: number;
}

// PromptTemplate Types
export interface PromptTemplate extends BaseEntity {
  idea_prompt?: string;
  image_prompt?: string;
  idea_model?: string;
  image_model?: string;
  updated_date?: string;
  language: "English" | "Japanese";
}

export interface CreatePromptTemplateDto {
  idea_prompt?: string;
  image_prompt?: string;
  idea_model?: string;
  image_model?: string;
}

export interface UpdatePromptTemplateDto extends PromptTemplate {
  idea_prompt?: string;
  image_prompt?: string;
  idea_model?: string;
  image_model?: string;
}

// SearchHistory Types
export interface SearchHistory extends BaseEntity {
  search_query: string;
  updated_date: string;
}
export interface CreateSearchHistoryDto {
  search_query: string;
}
// Generation service types
export interface GenerationOptions {
  theme: string;
  keywords: string[];
}
export interface GenerateImageBanner {
  banner_id: number;
}

// Chat service types
export interface ChatCompletionResponse {
  choices: {
    index: number;
    message: {
      role: "assistant";
      content: string;
    };
    finish_reason: string;
  }[];
}

export interface ChatPrompt {
  systemPrompt: string;
  userPrompt: string;
}
