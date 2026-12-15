// types of api responses we expect from backend.

export interface ApiResponse<T> {
  statusCode: number
  message: string
  data: T
}

export interface ApiError {
  statusCode: number
  message: string
  errors?: Record<string, string[]>
}

export interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}