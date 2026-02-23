export interface ApiResponse<T> {
  data: T | null
  error: {
    message: string
    code?: string
  } | null
  meta?: {
    total?: number
    page?: number
    limit?: number
  }
}

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface BookFilters {
  branchId?: string
  genreId?: string
  sort?: 'title_asc' | 'title_desc' | 'created_at_desc'
}

export interface SearchParams extends PaginationParams {
  query: string
  branchId?: string
  genreId?: string
}
