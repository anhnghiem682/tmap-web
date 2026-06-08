import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  options: SelectOption[]
  placeholder?: string
}

export default function Select({
  label,
  error,
  hint,
  options,
  placeholder,
  className = '',
  disabled,
  id,
  ...props
}: SelectProps) {
  const selectEl = (
    <div className="relative">
      <select
        id={id}
        disabled={disabled}
        className={`w-full appearance-none rounded-md border bg-white text-gray-900 px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 transition-colors duration-200 ${error ? 'border-red-500' : 'border-gray-200'} ${disabled ? 'bg-gray-100 cursor-not-allowed text-gray-400' : 'cursor-pointer'} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  )

  if (!label) return selectEl

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {selectEl}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
