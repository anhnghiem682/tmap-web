/**
 * TMAP Design System — Design Tokens
 * Source: document-root-agent/13-tmap-design-system.md
 *
 * Light-mode Enterprise IOC — Deep Tea Green + Weather Blue
 * KHÔNG hardcode hex/px trong component — luôn import token từ file này.
 */

// ─────────────────────────────────────────────
// COLOR TOKENS
// ─────────────────────────────────────────────

export const color = {
  // Primary — Deep Tea Green (brand + operation)
  primary: {
    900: '#1B5E20',
    800: '#2E7D32',
    700: '#388E3C',
    600: '#43A047',
    500: '#4CAF50',
    400: '#66BB6A',
    300: '#A5D6A7',
    100: '#E8F5E9',
    50: '#F1F8F2',
  },

  // Secondary — Weather Blue (data + realtime)
  secondary: {
    900: '#0D47A1',
    800: '#1565C0',
    700: '#1976D2',
    600: '#1E88E5',
    500: '#2196F3',
    300: '#90CAF9',
    100: '#E3F2FD',
    50: '#EFF6FF',
  },

  // Alert / Status colors
  alert: {
    normal: '#43A047',    // Bình thường — xanh lá
    monitor: '#FBC02D',   // Theo dõi — vàng (align với roadmap 02-web.md WATCH=#FBC02D)
    warning: '#FB8C00',   // Cảnh báo — cam
    critical: '#E53935',  // Nguy cơ cao — đỏ
    offline: '#757575',   // Offline — xám
  },

  // Alert background tints (dùng cho card, badge background)
  alertBg: {
    normal: '#E8F5E9',
    monitor: '#FFF8E1',
    warning: '#FFF3E0',
    critical: '#FFEBEE',
    offline: '#F5F5F5',
  },

  // Background — Light Enterprise
  background: {
    page: '#FAFAFA',
    surface: '#FFFFFF',
    elevated: '#F5F5F5',
    subtle: '#EEEEEE',
    sidebar: '#FFFFFF',
    header: '#FFFFFF',
  },

  // Text
  text: {
    primary: '#212121',
    secondary: '#424242',
    tertiary: '#757575',
    disabled: '#BDBDBD',
    inverse: '#FFFFFF',
    link: '#1565C0',
  },

  // Border
  border: {
    default: '#E0E0E0',
    strong: '#BDBDBD',
    focus: '#1B5E20',
    error: '#E53935',
  },

  // Status general (dùng cho badge, chip)
  status: {
    success: '#43A047',
    warning: '#FB8C00',
    error: '#E53935',
    info: '#1976D2',
  },

  // Map plot fill colors (aligned với roadmap 02-web.md section 4.3)
  mapPlot: {
    NORMAL: '#43A047',
    WATCH: '#FBC02D',
    ALERT: '#FB8C00',
    CRITICAL: '#E53935',
    OFFLINE: '#757575',
  },
} as const;

// ─────────────────────────────────────────────
// SPACING TOKENS (px values as numbers)
// ─────────────────────────────────────────────

export const spacing = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
} as const;

// ─────────────────────────────────────────────
// TYPOGRAPHY TOKENS
// ─────────────────────────────────────────────

export const typography = {
  fontFamily: {
    sans: "'Inter', 'Google Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
  },

  fontSize: {
    xs: '11px',
    sm: '12px',
    base: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '28px',
    '4xl': '32px',
    '5xl': '40px',
  },

  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  lineHeight: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.75',
  },

  // Typography hierarchy (doc 13 section 6.2)
  h1: { fontSize: '28px', fontWeight: '600', lineHeight: '1.25' },
  h2: { fontSize: '24px', fontWeight: '600', lineHeight: '1.3' },
  h3: { fontSize: '20px', fontWeight: '600', lineHeight: '1.35' },
  body: { fontSize: '14px', fontWeight: '400', lineHeight: '1.5' },
  caption: { fontSize: '12px', fontWeight: '400', lineHeight: '1.4' },
  label: { fontSize: '12px', fontWeight: '500', lineHeight: '1.4' },
} as const;

// ─────────────────────────────────────────────
// BORDER RADIUS TOKENS
// ─────────────────────────────────────────────

export const borderRadius = {
  none: '0px',
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '12px',
  '2xl': '16px',
  full: '9999px',
} as const;

// ─────────────────────────────────────────────
// SHADOW TOKENS
// ─────────────────────────────────────────────

export const shadow = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 2px 4px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
  lg: '0 4px 8px -2px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.06)',
  xl: '0 8px 16px -4px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05)',
  '2xl': '0 16px 32px -8px rgba(0, 0, 0, 0.12)',
  card: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.06)',
  focus: '0 0 0 3px rgba(27, 94, 32, 0.25)',
} as const;

// ─────────────────────────────────────────────
// LAYOUT TOKENS
// ─────────────────────────────────────────────

export const layout = {
  sidebarWidth: {
    collapsed: '72px',
    expanded: '240px',
  },
  headerHeight: '64px',
  rightPanelWidth: '320px',
  maxContentWidth: '1920px',
} as const;

// ─────────────────────────────────────────────
// Z-INDEX TOKENS
// ─────────────────────────────────────────────

export const zIndex = {
  base: 0,
  dropdown: 100,
  sticky: 200,
  sidebar: 300,
  header: 400,
  modal: 500,
  tooltip: 600,
  toast: 700,
  mapPopup: 150,
} as const;

// ─────────────────────────────────────────────
// TRANSITION TOKENS
// ─────────────────────────────────────────────

export const transition = {
  fast: '100ms ease-in-out',
  normal: '200ms ease-in-out',
  slow: '300ms ease-in-out',
  sidebar: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

// Default export — full token map
const tokens = {
  color,
  spacing,
  typography,
  borderRadius,
  shadow,
  layout,
  zIndex,
  transition,
} as const;

export type Tokens = typeof tokens;
export default tokens;
