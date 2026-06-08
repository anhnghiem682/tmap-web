import type { ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'link'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  /** Icon placed before the label */
  leftIcon?: ReactNode
  /** Icon placed after the label */
  rightIcon?: ReactNode
  children: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-tea-600 to-tea-700 hover:from-tea-700 hover:to-tea-800 active:scale-[0.98] text-white border-none shadow-sm hover:shadow-md',
  secondary:
    'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200',
  danger:
    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white border-none',
  ghost:
    'bg-transparent hover:bg-tea-50 text-tea-700 border-none',
  link:
    'bg-transparent text-weather-700 underline border-none px-0 py-0 h-auto',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs h-8',
  md: 'px-4 py-2 text-sm h-9',
  lg: 'px-5 py-2.5 text-base h-10',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  children,
  className = '',
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 cursor-pointer ${VARIANT_CLASSES[variant]} ${variant === 'link' ? '' : SIZE_CLASSES[size]} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      style={style}
      {...props}
    >
      {loading && (
        <span
          className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      )}
      {!loading && leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>}
      {children}
      {rightIcon && !loading && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
    </button>
  )
}
