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
  banner_id?: number;
}

// PromptTemplate Types
export interface PromptTemplate extends BaseEntity {
  idea_prompt: string;
  image_prompt: string;
  updated_date: string;
}

export interface CreatePromptTemplateDto {
  template_name: string;
  template_data: string;
}

export interface UpdatePromptTemplateDto {
  template_name?: string;
  template_data?: string;
}

// SearchHistory Types
export interface SearchHistory extends BaseEntity {
  search_query: string;
  updated_date: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// API Function Types
export interface CrudOperations<T, CreateDto, UpdateDto> {
  create: (data: CreateDto) => Promise<ApiResponse<T>>;
  findAll: () => Promise<ApiResponse<T[]>>;
  findOne: (id: number) => Promise<ApiResponse<T>>;
  update: (id: number, data: UpdateDto) => Promise<ApiResponse<T>>;
  delete: (id: number) => Promise<ApiResponse<void>>;
}

// Specific API Types
export type GenerationApi = CrudOperations<
  Generation,
  CreateGenerationDto,
  UpdateGenerationDto
>;
export type BannerApi = CrudOperations<
  Banner,
  CreateBannerDto,
  UpdateBannerDto
>;
export type PinApi = CrudOperations<Pin, CreatePinDto, UpdatePinDto>;
export type PromptTemplateApi = CrudOperations<
  PromptTemplate,
  CreatePromptTemplateDto,
  UpdatePromptTemplateDto
>;

// Query Parameters Types
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface GenerationQueryParams extends PaginationParams {
  keyword?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface BannerQueryParams extends PaginationParams {
  generationId?: number;
  name?: string;
  score?: string;
}

export interface PinQueryParams extends PaginationParams {
  bannerId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface PromptTemplateQueryParams extends PaginationParams {
  templateName?: string;
}
