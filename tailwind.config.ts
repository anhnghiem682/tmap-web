import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary — Deep Tea Green (from tokens.ts color.primary)
        tea: {
          50: '#F1F8F2',
          100: '#E8F5E9',
          200: '#C8E6C9',
          300: '#A5D6A7',
          400: '#66BB6A',
          500: '#4CAF50',
          600: '#43A047',
          700: '#388E3C',
          800: '#2E7D32',
          900: '#1B5E20',
        },
        // Secondary — Weather Cyan/Teal (from tokens.ts color.secondary)
        weather: {
          50: '#E5F7FC',
          100: '#CCEEF8',
          200: '#99DDF1',
          300: '#67D9F0',
          500: '#00b4d8',
          600: '#009BBB',
          700: '#00839E',
          800: '#00677d',
          900: '#004B5A',
        },
        // Alert / Status colors (semantic)
        status: {
          normal: '#43A047',
          monitor: '#FBC02D',
          warning: '#FB8C00',
          critical: '#E53935',
          offline: '#757575',
        },
        // Gray uses Tailwind built-in — not extended here

        // MD3 Design System tokens (new redesign screens)
        'primary': '#0f5238',
        'on-primary': '#ffffff',
        'primary-container': '#2d6a4f',
        'on-primary-container': '#a8e7c5',
        'inverse-primary': '#95d4b3',
        'primary-fixed': '#b1f0ce',
        'primary-fixed-dim': '#95d4b3',
        'on-primary-fixed': '#002114',
        'on-primary-fixed-variant': '#0e5138',
        'secondary': '#00677d',
        'on-secondary': '#ffffff',
        'secondary-container': '#50d9fe',
        'on-secondary-container': '#005c70',
        'secondary-fixed': '#b3ebff',
        'secondary-fixed-dim': '#4cd6fb',
        'on-secondary-fixed': '#001f27',
        'on-secondary-fixed-variant': '#004e5f',
        'tertiary': '#5f4200',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#7e5800',
        'on-tertiary-container': '#ffd388',
        'tertiary-fixed': '#ffdea9',
        'tertiary-fixed-dim': '#ffba27',
        'on-tertiary-fixed': '#271900',
        'on-tertiary-fixed-variant': '#5e4100',
        'error': '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',
        'surface': '#f6faff',
        'surface-dim': '#d2dbe4',
        'surface-bright': '#f6faff',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#ecf5fe',
        'surface-container': '#e6eff8',
        'surface-container-high': '#e0e9f2',
        'surface-container-highest': '#dbe4ed',
        'surface-tint': '#2c694e',
        'surface-variant': '#dbe4ed',
        'on-surface': '#141d23',
        'on-surface-variant': '#404943',
        'inverse-surface': '#293138',
        'inverse-on-surface': '#e9f2fb',
        'outline': '#707973',
        'outline-variant': '#bfc9c1',
        'background': '#f6faff',
        'on-background': '#141d23',
      },

      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },

      borderRadius: {
        'xl2': '1rem',
        'full': '9999px',
      },

      fontSize: {
        // Tailwind defaults kept; add custom kpi size
        kpi: ['32px', { lineHeight: '1.2', fontWeight: '700' }],
        'kpi-display': ['28px', { lineHeight: '34px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-h1': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'headline-h2': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'body-base': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'label-bold': ['12px', { lineHeight: '16px', fontWeight: '600' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '300' }],
      },

      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        focus: '0 0 0 3px rgba(67,160,71,0.2)',
      },
    },
  },
  plugins: [forms],
}

export default config
