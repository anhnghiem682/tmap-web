import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '../types/api';
import type { RefreshResponse } from '../types/auth';

/**
 * Base axios client cho TMAP API.
 *
 * - baseURL từ VITE_API_BASE_URL (default: http://localhost:8080/api/v1)
 * - Request interceptor: attach Authorization: Bearer <accessToken> từ authStore
 * - Response interceptor: unwrap ApiResponse<T>, throw nếu success=false
 * - On 401: auto-refresh token; on retry fail → redirect /login
 *
 * Lưu ý: import authStore ở đây tạo circular risk nếu authStore import api.
 * Pattern: authStore không import api, api đọc authStore qua getState().
 */

const API_BASE_URL = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) ?? 'http://localhost:8080/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  withCredentials: true, // Gửi httpOnly cookie (refresh token)
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─────────────────────────────────────────────
// Request interceptor — attach access token
// ─────────────────────────────────────────────

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Lazy import để tránh circular dependency
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { useAuthStore } = require('../stores/authStore') as typeof import('../stores/authStore');
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─────────────────────────────────────────────
// Response interceptor — unwrap ApiResponse + handle 401
// ─────────────────────────────────────────────

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else if (token) {
      resolve(token);
    }
  });
  refreshQueue = [];
};

apiClient.interceptors.response.use(
  (response) => {
    // Unwrap ApiResponse<T> wrapper
    const body = response.data as ApiResponse<unknown>;
    if (typeof body === 'object' && body !== null && 'success' in body) {
      if (!body.success) {
        return Promise.reject(new ApiError(body.message ?? 'Lỗi không xác định', body.errors));
      }
      // Return the unwrapped data so callers get T directly
      return { ...response, data: body.data };
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue request until refresh completes
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve: (token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          }, reject });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // POST /auth/refresh sends httpOnly cookie automatically (withCredentials: true)
        const refreshResponse = await apiClient.post<ApiResponse<RefreshResponse>>('/auth/refresh');
        const newToken = (refreshResponse.data as unknown as RefreshResponse).accessToken;

        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { useAuthStore } = require('../stores/authStore') as typeof import('../stores/authStore');
        useAuthStore.getState().updateToken(newToken);

        processQueue(null, newToken);
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Refresh failed → clear auth + redirect to login
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { useAuthStore } = require('../stores/authStore') as typeof import('../stores/authStore');
        useAuthStore.getState().clearAuth();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ─────────────────────────────────────────────
// Custom error class
// ─────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly errors?: string[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export default apiClient;
