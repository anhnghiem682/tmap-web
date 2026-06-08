/**
 * Mock apiClient for test environment.
 * Replaces the real axios client (with interceptors that use require())
 * with a plain axios instance that MSW can intercept cleanly.
 */
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080/api/v1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
})

// Minimal response interceptor: unwrap ApiResponse<T>
apiClient.interceptors.response.use(
  (response) => {
    const body = response.data as { success?: boolean; data?: unknown; message?: string | null }
    if (typeof body === 'object' && body !== null && 'success' in body) {
      if (!body.success) {
        return Promise.reject(new Error(body.message ?? 'API error'))
      }
      return { ...response, data: body.data }
    }
    return response
  },
  (error) => Promise.reject(error),
)

export default apiClient

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly errors?: string[],
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
