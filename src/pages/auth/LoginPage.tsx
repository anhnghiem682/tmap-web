import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import axios from 'axios'
import { Leaf, Mail, Eye, EyeOff, Check, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../../shared/stores/authStore'
import type { ApiResponse } from '../../shared/types/api'
import type { UserInfo, LoginResponse } from '../../shared/types/auth'

// ── Schema ──────────────────────────────────────────────────────────────────
// password: required-only (login không validate strength, chỉ required)
const loginSchema = z.object({
  email: z.string().min(1, 'Vui lòng nhập email hoặc tên đăng nhập'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

type LoginForm = z.infer<typeof loginSchema>

const LAST_EMAIL_KEY = 'tmap.lastEmail'

// ── Feature list for branding panel ────────────────────────────────────────
const FEATURES = [
  'Bản đồ vùng chè realtime',
  'Giám sát cảnh báo tức thời',
  'Điều hành 5 cấp tổ chức',
]

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [rememberDevice, setRememberDevice] = useState(false)

  // Prefill email từ localStorage nếu đã từng "Ghi nhớ thiết bị"
  const savedEmail =
    typeof window !== 'undefined' ? (localStorage.getItem(LAST_EMAIL_KEY) ?? '') : ''

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: savedEmail, password: '' },
  })

  // ── Submit handler ────────────────────────────────────────────────────────
  const onSubmit = async (data: LoginForm) => {
    setServerError(null)
    try {
      const res = await axios.post<ApiResponse<LoginResponse>>(
        `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'}/auth/login`,
        data,
        { withCredentials: true },
      )
      if (res.data.success && res.data.data) {
        const { accessToken, userInfo } = res.data.data
        // Lưu email nếu user tick "Ghi nhớ thiết bị này"
        if (rememberDevice) {
          localStorage.setItem(LAST_EMAIL_KEY, data.email)
        } else {
          localStorage.removeItem(LAST_EMAIL_KEY)
        }
        setAuth(accessToken, userInfo as UserInfo)
        navigate('/dashboard', { replace: true })
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setServerError(t('auth.login.error.invalid'))
      } else {
        setServerError(t('auth.login.error.server'))
      }
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left branding panel ─────────────────────────────────────────── */}
      <div
        className="hidden md:flex w-1/2 flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-tea-900 via-tea-800 to-tea-700"
      >
        {/* Dot grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
          aria-hidden="true"
        />

        {/* Content */}
        <div className="relative z-10 px-12 max-w-sm text-center">
          {/* Logo mark */}
          <div className="w-16 h-16 bg-white/20 rounded-2xl backdrop-blur flex items-center justify-center mx-auto">
            <Leaf size={28} className="text-white" aria-hidden="true" />
          </div>

          <h1 className="text-3xl font-bold text-white mt-6">TMAP</h1>
          <p className="text-base mt-2 max-w-xs mx-auto text-tea-300">
            Nền tảng điều hành số vùng nguyên liệu chè Vinatea
          </p>

          {/* Divider */}
          <div className="w-12 h-0.5 mt-6 mx-auto bg-tea-500" />

          {/* Feature list */}
          <ul className="mt-6 space-y-3 text-left">
            {FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-white" aria-hidden="true" />
                </div>
                <span className="text-sm text-white/90">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p className="absolute bottom-6 text-xs text-tea-300">
          © 2026 Tổng công ty Chè Việt Nam
        </p>
      </div>

      {/* ── Right form panel ────────────────────────────────────────────── */}
      <div className="w-full md:w-1/2 bg-white flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="mb-8">
            {/* Mobile logo (hidden on md+) */}
            <div className="flex items-center gap-3 mb-6 md:hidden">
              <div className="w-8 h-8 bg-tea-600 rounded-lg flex items-center justify-center">
                <Leaf size={16} className="text-white" aria-hidden="true" />
              </div>
              <span className="text-sm font-bold text-tea-800 tracking-wide">TMAP</span>
            </div>

            <h2 className="text-2xl font-semibold text-gray-900">Đăng nhập</h2>
            <p className="text-sm text-gray-500 mt-1">{t('auth.login.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email field */}
            <div className="mb-4">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                {t('auth.login.email')}
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <Mail size={16} aria-hidden="true" />
                </div>
                <input
                  id="email"
                  type="text"
                  autoComplete="username"
                  placeholder="admin hoặc admin@vinatea.vn"
                  {...register('email')}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-tea-600 transition-colors ${
                    errors.email
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-gray-200 focus:ring-tea-600/20'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password field */}
            <div className="mb-4">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                {t('auth.login.password')}
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  className={`w-full px-3 py-2.5 pr-10 rounded-lg border text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-tea-600 transition-colors ${
                    errors.password
                      ? 'border-red-500 focus:ring-red-500/20'
                      : 'border-gray-200 focus:ring-tea-600/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff size={16} aria-hidden="true" />
                  ) : (
                    <Eye size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Checkbox + Quên mật khẩu */}
            <div className="flex items-center justify-between mb-6">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="rememberDevice"
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-tea-600 focus:ring-tea-600/20 accent-tea-600"
                />
                <span className="text-sm text-gray-600">Ghi nhớ thiết bị này</span>
              </label>
              <Link
                to="/auth/forgot-password"
                className="text-sm text-tea-600 hover:text-tea-700 transition-colors"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {/* Server error banner */}
            {serverError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
                <AlertCircle size={16} className="flex-shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 bg-tea-600 hover:bg-tea-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
            >
              {isSubmitting ? 'Đang đăng nhập...' : t('auth.login.submit')}
            </button>
          </form>

          {/* Form footer */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              TMAP · © 2026 Tổng công ty Chè Việt Nam
            </p>
            <p className="mt-1 text-xs text-gray-400">
              <a href="#" className="hover:text-gray-600 transition-colors">
                Chính sách bảo mật
              </a>
              {' · '}
              <a href="#" className="hover:text-gray-600 transition-colors">
                Điều khoản
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
