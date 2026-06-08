import { useEffect } from 'react'
import axios from 'axios'
import { useAuthStore } from '../stores/authStore'
import type { UserInfo } from '../types/auth'

const API_BASE = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) ?? 'http://localhost:8080/api/v1'

/**
 * Chạy 1 lần khi app khởi động: thử restore session qua refresh token cookie.
 * 1. POST /auth/refresh → lấy access token mới (cookie httpOnly tự gửi)
 * 2. GET  /auth/me      → lấy thông tin user
 * 3. setAuth() → app tiếp tục bình thường, không cần login lại
 * Nếu cả hai đều fail → isInitializing=false, ProtectedRoute redirect login như cũ.
 */
export default function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { setAuth, setInitializing } = useAuthStore()

  useEffect(() => {
    async function restoreSession() {
      try {
        const client = axios.create({ baseURL: API_BASE, withCredentials: true })

        // Bước 1: refresh token
        const refreshRes = await client.post<{ success: boolean; data: { accessToken: string } }>('/auth/refresh')
        const token = refreshRes.data?.data?.accessToken
        if (!token) throw new Error('no token')

        // Bước 2: lấy user info
        const meRes = await client.get<{ success: boolean; data: UserInfo }>('/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const user = meRes.data?.data
        if (!user) throw new Error('no user')

        setAuth(token, user)
      } catch {
        // Không có session hợp lệ → ProtectedRoute sẽ redirect /login
      } finally {
        setInitializing(false)
      }
    }

    void restoreSession()
  }, [setAuth, setInitializing])

  return <>{children}</>
}
