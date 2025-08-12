export interface ApiResponseType<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: any;
  errors?: Record<string, unknown> | string[];
}