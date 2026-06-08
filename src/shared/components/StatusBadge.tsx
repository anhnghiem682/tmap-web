/**
 * StatusBadge — backward-compatible upgrade.
 * Old API: `label` + `variant` ('success'|'warning'|'error'|'info'|'default')
 * New API: same props still work. Rendering switched to Tailwind classes.
 */

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'default'

interface StatusBadgeProps {
  label: string
  variant?: BadgeVariant
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  error: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
  default: 'bg-gray-100 text-gray-600',
}

export default function StatusBadge({ label, variant = 'default' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${VARIANT_CLASSES[variant]}`}
    >
      {label}
    </span>
  )
}
