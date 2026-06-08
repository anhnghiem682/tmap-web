/**
 * API response wrapper types — khớp với backend ApiResponse<T> convention
 * Source: backend.md "Response format chuẩn"
 */

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  errors?: string[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  total: number;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ApiPageResponse<T> extends ApiResponse<PageResponse<T>> {}

/** Sort parameter helper */
export interface SortParam {
  field: string;
  direction: 'asc' | 'desc';
}

/** Common list query params */
export interface ListParams {
  page?: number;
  size?: number;
  sort?: string;
}
