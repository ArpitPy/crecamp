/**
 * Standard API response shape.
 */
export type ApiResponse<T> = {
  data?: T
  error?: string
}
