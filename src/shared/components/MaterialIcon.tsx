interface MaterialIconProps {
  name: string
  size?: number
  fill?: boolean
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700
  className?: string
}

export function MaterialIcon({ name, size = 20, fill = false, weight = 400, className = '' }: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={{
        fontSize: size,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${size}`,
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      {name}
    </span>
  )
}
