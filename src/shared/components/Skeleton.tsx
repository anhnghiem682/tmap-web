/**
 * Skeleton — backward-compatible upgrade.
 * Old API: width, height, borderRadius, className, style
 * New API: same + `variant?: 'text'|'rect'|'circle'`
 * Animation uses Tailwind `animate-skeleton` (defined in index.css).
 */

type SkeletonVariant = 'text' | 'rect' | 'circle'

export interface SkeletonProps {
  width?: string | number
  height?: string | number
  /** Legacy prop — still supported */
  borderRadius?: string | number
  variant?: SkeletonVariant
  className?: string
  style?: React.CSSProperties
}

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius,
  variant = 'rect',
  className = '',
  style,
}: SkeletonProps) {
  // Determine border-radius from variant if not explicitly provided
  const resolvedRadius =
    borderRadius !== undefined
      ? borderRadius
      : variant === 'circle'
        ? '9999px'
        : variant === 'text'
          ? '4px'
          : '4px'

  // For circle variant, use height as width when width is default
  const resolvedWidth = variant === 'circle' && width === '100%' ? height : width

  return (
    <div
      className={`animate-skeleton flex-shrink-0 ${className}`}
      style={{
        width: resolvedWidth,
        height,
        borderRadius: resolvedRadius,
        ...style,
      }}
    />
  )
}

/** Stacked group of skeleton lines — useful for text placeholders. */
export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '60%' : '100%'} height={16} variant="text" />
      ))}
    </div>
  )
}

/** Full-width card-shaped skeleton placeholder. */
export function SkeletonCard({ height = 120 }: { height?: number }) {
  return <Skeleton width="100%" height={height} borderRadius={12} />
}
