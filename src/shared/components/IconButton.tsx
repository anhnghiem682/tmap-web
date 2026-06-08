import type { ReactNode } from 'react'

type IconButtonVariant = 'default' | 'ghost' | 'primary' | 'danger'
type IconButtonSize = 'sm' | 'md' | 'lg'
type IconButtonShape = 'square' | 'circle'

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode
  tooltip: string
  variant?: IconButtonVariant
  size?: IconButtonSize
  shape?: IconButtonShape
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  default: 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900',
  primary: 'bg-tea-600 text-white hover:bg-tea-700 border-none',
  danger: 'bg-red-600 text-white hover:bg-red-700 border-none',
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-10 h-10',
}

export default function IconButton({
  icon,
  tooltip,
  variant = 'ghost',
  size = 'md',
  shape = 'square',
  className = '',
  disabled,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={tooltip}
      title={tooltip}
      disabled={disabled}
      className={`inline-flex items-center justify-center flex-shrink-0 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-tea-600/20 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${shape === 'circle' ? 'rounded-full' : 'rounded-md'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      {...props}
    >
      {icon}
    </button>
  )
}
