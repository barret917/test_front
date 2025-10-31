export const theme = {
  colors: {
    bg: '#ffffff',
    surface: '#f8fafc',
    fg: '#0f172a',
    muted: '#6b7280',
    primary: '#2563eb',
    primaryHover: '#1d4ed8',
    border: '#e5e7eb',
    successBg: '#dcfce7',
    successFg: '#166534',
    warnBg: '#fef3c7',
    warnFg: '#92400e',
    dangerBg: '#fee2e2',
    dangerFg: '#991b1b',
  },
  radius: '8px',
  shadow: '0 1px 2px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.1)',
  breakpoints: {
    sm: '560px',
    md: '768px',
    lg: '1024px',
  },
} as const

export type AppTheme = typeof theme


