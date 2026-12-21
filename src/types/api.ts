/** Standard envelope the Express API is expected to return. */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface PageQuery {
  page?: number;
  limit?: number;
}

/** Normalised error shape produced by the Axios interceptor and mock services. */
export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string>;
}
