import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import axios from 'axios'
import { useAuthStore } from '../../shared/stores/authStore'
import tokens from '../../design-system/tokens'
import type { ApiResponse } from '../../shared/types/api'
import type { UserInfo, LoginResponse } from '../../shared/types/auth'

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginForm) => {
    setServerError(null)
    try {
      const res = await axios.post<ApiResponse<LoginResponse>>(
        `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'}/api/v1/auth/login`,
        data,
        { withCredentials: true },
      )
      if (res.data.success && res.data.data) {
        const { accessToken, userInfo } = res.data.data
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
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tokens.color.background.page,
        fontFamily: tokens.typography.fontFamily.sans,
      }}
    >
      <div
        style={{
          width: 400,
          padding: tokens.spacing[8],
          backgroundColor: tokens.color.background.surface,
          borderRadius: tokens.borderRadius.xl,
          boxShadow: tokens.shadow.lg,
          border: `1px solid ${tokens.color.border.default}`,
        }}
      >
        {/* Logo / Header */}
        <div style={{ textAlign: 'center', marginBottom: tokens.spacing[8] }}>
          <div
            style={{
              width: 56,
              height: 56,
              backgroundColor: tokens.color.primary[600],
              borderRadius: tokens.borderRadius.lg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              marginBottom: tokens.spacing[4],
            }}
          >
            <span style={{ color: '#fff', fontSize: 24, fontWeight: 700 }}>T</span>
          </div>
          <h1
            style={{
              fontSize: tokens.typography.fontSize['2xl'],
              fontWeight: tokens.typography.fontWeight.bold,
              color: tokens.color.text.primary,
              margin: 0,
            }}
          >
            TMAP
          </h1>
          <p
            style={{
              fontSize: tokens.typography.fontSize.sm,
              color: tokens.color.text.secondary,
              marginTop: tokens.spacing[1],
            }}
          >
            {t('auth.login.subtitle')}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Email field */}
          <div style={{ marginBottom: tokens.spacing[4] }}>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                fontSize: tokens.typography.fontSize.sm,
                fontWeight: tokens.typography.fontWeight.medium,
                color: tokens.color.text.primary,
                marginBottom: tokens.spacing[1],
              }}
            >
              {t('auth.login.email')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              style={{
                width: '100%',
                padding: `${tokens.spacing[2]} ${tokens.spacing[3]}`,
                border: `1px solid ${errors.email ? tokens.color.border.error : tokens.color.border.default}`,
                borderRadius: tokens.borderRadius.md,
                fontSize: tokens.typography.fontSize.sm,
                color: tokens.color.text.primary,
                outline: 'none',
                boxSizing: 'border-box',
              }}
              placeholder="admin@vinatea.vn"
            />
            {errors.email && (
              <p style={{ color: tokens.color.status.error, fontSize: tokens.typography.fontSize.xs, marginTop: tokens.spacing[1] }}>
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password field */}
          <div style={{ marginBottom: tokens.spacing[6] }}>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontSize: tokens.typography.fontSize.sm,
                fontWeight: tokens.typography.fontWeight.medium,
                color: tokens.color.text.primary,
                marginBottom: tokens.spacing[1],
              }}
            >
              {t('auth.login.password')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                {...register('password')}
                style={{
                  width: '100%',
                  padding: `${tokens.spacing[2]} ${tokens.spacing[10]} ${tokens.spacing[2]} ${tokens.spacing[3]}`,
                  border: `1px solid ${errors.password ? tokens.color.border.error : tokens.color.border.default}`,
                  borderRadius: tokens.borderRadius.md,
                  fontSize: tokens.typography.fontSize.sm,
                  color: tokens.color.text.primary,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: tokens.spacing[3],
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: tokens.color.text.tertiary,
                  fontSize: tokens.typography.fontSize.sm,
                  padding: 0,
                }}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
            {errors.password && (
              <p style={{ color: tokens.color.status.error, fontSize: tokens.typography.fontSize.xs, marginTop: tokens.spacing[1] }}>
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Server error */}
          {serverError && (
            <div
              style={{
                padding: tokens.spacing[3],
                backgroundColor: tokens.color.alertBg.critical,
                border: `1px solid ${tokens.color.alert.critical}`,
                borderRadius: tokens.borderRadius.md,
                marginBottom: tokens.spacing[4],
              }}
            >
              <p style={{ color: tokens.color.alert.critical, fontSize: tokens.typography.fontSize.sm, margin: 0 }}>
                {serverError}
              </p>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: tokens.spacing[3],
              backgroundColor: isSubmitting ? tokens.color.primary[300] : tokens.color.primary[600],
              color: '#fff',
              border: 'none',
              borderRadius: tokens.borderRadius.md,
              fontSize: tokens.typography.fontSize.sm,
              fontWeight: tokens.typography.fontWeight.semibold,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              transition: tokens.transition.normal,
            }}
          >
            {isSubmitting ? 'Đang đăng nhập...' : t('auth.login.submit')}
          </button>
        </form>
      </div>
    </div>
  )
}
