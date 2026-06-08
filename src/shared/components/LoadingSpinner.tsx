/**
 * LoadingSpinner — backward-compatible upgrade.
 * Old API: `fullScreen?` + `size?: number` (pixel value)
 * New API: same, plus named `spinnerSize?: 'sm'|'md'|'lg'`
 * Default color changed to tea-600.
 */

type SpinnerSize = 'sm' | 'md' | 'lg'

const NAMED_SIZES: Record<SpinnerSize, number> = {
  sm: 16,
  md: 24,
  lg: 40,
}

interface LoadingSpinnerProps {
  fullScreen?: boolean
  /** Legacy: explicit pixel size */
  size?: number
  /** New: named size (sm=16, md=24, lg=40) — used when `size` not provided */
  spinnerSize?: SpinnerSize
}

export default function LoadingSpinner({ fullScreen, size, spinnerSize = 'lg' }: LoadingSpinnerProps) {
  const resolvedSize = size ?? NAMED_SIZES[spinnerSize]

  const spinner = (
    <div
      role="status"
      aria-label="Đang tải..."
      className="rounded-full border-[3px] border-tea-100 border-t-tea-600 animate-spin"
      style={{ width: resolvedSize, height: resolvedSize }}
    />
  )

  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        {spinner}
      </div>
    )
  }

  return spinner
}
