import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { Leaf, Eye, EyeOff, Check, AlertCircle, ArrowLeft, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { apiClient } from '../../shared/lib/api'

// ── Schema ──────────────────────────────────────────────────────────────────
const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>

// ── Feature list for branding panel ────────────────────────────────────────
const FEATURES = [
  'Bản đồ vùng chè realtime',
  'Giám sát cảnh báo tức thời',
  'Điều hành 5 cấp tổ chức',
]

export default function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
  })

  // ── Mutation ──────────────────────────────────────────────────────────────
  const resetPassword = useMutation({
    mutationFn: (data: { token: string; newPassword: string }) =>
      apiClient.post('/auth/reset-password', data),
    onSuccess: () => {
      setServerError(null)
      // Redirect to login after short delay so user sees success message
      setTimeout(() => navigate('/login', { replace: true }), 2000)
    },
    onError: (err: unknown) => {
      if (axios.isAxiosError(err) && (err.response?.status === 400 || err.response?.status === 404)) {
        setServerError(t('resetPassword.error.invalidToken'))
      } else {
        setServerError(t('resetPassword.error.server'))
      }
    },
  })

  const onSubmit = (data: ResetPasswordForm) => {
    if (!token) {
      setServerError(t('resetPassword.error.invalidToken'))
      return
    }
    setServerError(null)
    resetPassword.mutate({ token, newPassword: data.newPassword })
  }

  // If no token in URL, show error immediately
  const hasNoToken = !token

  return (
    <div className="min-h-screen flex">
      {/* ── Left branding panel ─────────────────────────────────────────── */}
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-tea-900 via-tea-800 to-tea-700">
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
          {/* Mobile logo (hidden on md+) */}
          <div className="flex items-center gap-3 mb-6 md:hidden">
            <div className="w-8 h-8 bg-tea-600 rounded-lg flex items-center justify-center">
              <Leaf size={16} className="text-white" aria-hidden="true" />
            </div>
            <span className="text-sm font-bold text-tea-800 tracking-wide">TMAP</span>
          </div>

          {/* No token error state */}
          {hasNoToken ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={32} className="text-red-500" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {t('resetPassword.title')}
              </h2>
              <p className="text-sm text-gray-500 mb-8">
                {t('resetPassword.error.invalidToken')}
              </p>
              <Link
                to="/auth/forgot-password"
                className="inline-flex items-center gap-2 w-full justify-center h-10 bg-tea-600 hover:bg-tea-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Yêu cầu link mới
              </Link>
            </div>
          ) : resetPassword.isSuccess ? (
            /* ── Success state ──────────────────────────────────────────── */
            <div className="text-center">
              <div className="w-16 h-16 bg-tea-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-tea-600" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {t('resetPassword.title')}
              </h2>
              <p className="text-sm text-gray-500 mb-8">
                {t('resetPassword.successMessage')}
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 w-full justify-center h-10 bg-tea-600 hover:bg-tea-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Đăng nhập ngay
              </Link>
            </div>
          ) : (
            /* ── Form state ─────────────────────────────────────────────── */
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900">
                  {t('resetPassword.title')}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Nhập mật khẩu mới cho tài khoản của bạn
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* New password field */}
                <div className="mb-4">
                  <label
                    htmlFor="newPassword"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    {t('resetPassword.newPassword')}
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <KeyRound size={16} aria-hidden="true" />
                    </div>
                    <input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      {...register('newPassword')}
                      className={`w-full pl-9 pr-10 py-2.5 rounded-lg border text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-tea-600 transition-colors ${
                        errors.newPassword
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
                  {errors.newPassword && (
                    <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>
                  )}
                </div>

                {/* Confirm password field */}
                <div className="mb-6">
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    {t('resetPassword.confirmPassword')}
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <KeyRound size={16} aria-hidden="true" />
                    </div>
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      {...register('confirmPassword')}
                      className={`w-full pl-9 pr-10 py-2.5 rounded-lg border text-sm text-gray-900 focus:outline-none focus:ring-2 focus:border-tea-600 transition-colors ${
                        errors.confirmPassword
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-gray-200 focus:ring-tea-600/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={16} aria-hidden="true" />
                      ) : (
                        <Eye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
                  )}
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
                  disabled={resetPassword.isPending}
                  className="w-full h-10 bg-tea-600 hover:bg-tea-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {resetPassword.isPending ? 'Đang xử lý...' : t('resetPassword.submit')}
                </button>
              </form>

              {/* Back to login */}
              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-tea-600 hover:text-tea-700 transition-colors"
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  Quay lại đăng nhập
                </Link>
              </div>
            </>
          )}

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
