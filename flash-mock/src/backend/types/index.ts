export type IdeaModelType = 
  "gpt-4o" |
  "gpt-4o-mini" |
  "gemini-2.0-flash-001" |
  "gemini-2.5-flash-preview-04-17";

export type IdeaImageModelType = 
  "dall-e-3" |
  "dall-e-2" |
  "imagen-3"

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
  is_new: boolean;
  updated_date: string;
}

export interface CreateGenerationDto {
  theme: string;
  keywords: string[];
  idea_prompt: string;
  error_message?: string;
  created_date?: string;
  updated_date?: string;
  is_new: boolean;
}

export interface UpdateGenerationDto {
  theme: string;
  keywords: string[];
  idea_prompt: string;
  error_message?: string;
  updated_date?: string;
  is_new: boolean;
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
  image_generated: boolean;
  pinned: boolean;
  s3_url?: string;
  loaded?: boolean;
  hierarchy: number;
  keywords: string[];
}

export interface CreateBannerDto {
  generation_id: number;
  name: string;
  description: string;
  idea_prompt: string;
  image_prompt: string;
  score: string;
  image_file?: Blob | ArrayBuffer | null;
  keywords: string[];
}
export interface UpdateBannerDto {
  name?: string;
  description?: string;
  idea_prompt?: string;
  image_prompt?: string;
  score?: string;
  image_file?: Blob | ArrayBuffer | null;
  image_generated?: boolean;
  updated_date?: string;
}

// Pin Types
export interface Pin extends BaseEntity {
  banner_id: number;
}

export interface CreatePinDto {
  banner_id: number;
  created_date: string;
}

export interface UpdatePinDto {
  banner_id: number;
  updated_date: string;
}
export interface UnPinDto {
  banner_id: number;
}

// PromptTemplate Types
export interface PromptTemplate extends BaseEntity {
  idea_model: IdeaModelType;
  image_model: IdeaImageModelType;
  language: "ja" | "en";
  idea_prompt: string;
  image_prompt: string;
  created_date: string;
  updated_date?: string;
}

export interface IdeaModelDto {
  idea_model: IdeaModelType;
  updated_date?: string;
}
export interface ImageModelDto {
  image_model: IdeaImageModelType;
  updated_date?: string;
}
export interface IdeaPromptDto {
  idea_prompt: string;
  updated_date?: string;
}
export interface ImagePromptDto {
  image_prompt: string;
  updated_date?: string;
}
export interface LanguageDto {
  language: "ja" | "en";
  updated_date?: string;
}

// SearchHistory Types
export interface SearchHistory extends BaseEntity {
  search_query: string;
  updated_date: string;
}
export interface CreateSearchHistoryDto {
  search_query: string;
  created_date?: string;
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
