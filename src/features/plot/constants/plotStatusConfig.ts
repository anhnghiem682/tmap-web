import { color } from '../../../design-system/tokens'

export const PLOT_STATUS_COLORS: Record<
  string,
  { fill: string; outline: string; badge: string }
> = {
  ACTIVE: {
    fill: color.primary[700],
    outline: color.primary[900],
    badge: color.primary[700],
  },
  ALERT: {
    fill: color.alert.critical,
    outline: '#B71C1C',
    badge: color.alert.critical,
  },
  RENOVATION: {
    fill: color.alert.warning,
    outline: '#E65100',
    badge: color.alert.warning,
  },
  SUSPENDED: {
    fill: color.alert.offline,
    outline: '#424242',
    badge: color.alert.offline,
  },
  NEEDS_INSPECTION: {
    fill: color.secondary[700],
    outline: color.secondary[900],
    badge: color.secondary[700],
  },
} as const

export const getPlotStatusColor = (status: string) =>
  PLOT_STATUS_COLORS[status] ?? PLOT_STATUS_COLORS['SUSPENDED']
