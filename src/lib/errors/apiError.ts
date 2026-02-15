/**
 * Controlled errors thrown inside APIs.
 * These are safe to expose to clients.
 */
export class ApiError extends Error {
  statusCode: number
  isOperational: boolean

  constructor(message: string, statusCode = 500) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
  }
}
