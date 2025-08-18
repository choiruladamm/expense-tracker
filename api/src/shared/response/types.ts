export interface ValidationError {
  field: string;
  message: string;
  receivedValue?: string | number | boolean | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponseSuccess<T> {
  success: true;
  message: string;
  data?: T;
  meta?: PaginationMeta;
}

export interface ApiResponseError {
  success: false;
  message: string;
  errors?: ValidationError[] | Record<string, string> | string[];
}

export type ApiResponseType<T = unknown> = ApiResponseSuccess<T> | ApiResponseError;