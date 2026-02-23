import type { ApiResponse } from '@/types/api'

export function successResponse<T>(
  data: T,
  meta?: ApiResponse<T>['meta']
): ApiResponse<T> {
  return {
    data,
    error: null,
    meta,
  }
}

export function errorResponse<T = never>(
  message: string,
  code?: string
): ApiResponse<T> {
  return {
    data: null,
    error: { message, code },
  }
}
