import { forwardRef } from 'react'
import type { ReactNode, InputHTMLAttributes } from 'react'

type InputSize = 'sm' | 'md'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  inputSize?: InputSize
}

const SIZE_CLASSES: Record<InputSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-3 py-2 text-sm',
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  inputSize = 'md',
  className = '',
  disabled,
  id,
  ...props
}, ref) {
  const baseInput = `w-full rounded-md border bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 transition-colors duration-200 ${SIZE_CLASSES[inputSize]} ${error ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200'} ${disabled ? 'bg-gray-100 cursor-not-allowed text-gray-400' : ''}`

  const input = (
    <div className="relative">
      {leftIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          {leftIcon}
        </div>
      )}
      <input
        ref={ref}
        id={id}
        disabled={disabled}
        className={`${baseInput} ${leftIcon ? 'pl-9' : ''} ${rightIcon ? 'pr-9' : ''} ${className}`}
        {...props}
      />
      {rightIcon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          {rightIcon}
        </div>
      )}
    </div>
  )

  if (!label) return input

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {input}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
})

export default Input
