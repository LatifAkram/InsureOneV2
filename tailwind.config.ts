import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        ui: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        purple: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
        },
        blue: {
          50: '#EFF6FF',
          500: '#3B82F6',
        },
        green: {
          50: '#ECFDF5',
          500: '#10B981',
        },
        red: {
          50: '#FEF2F2',
          500: '#EF4444',
        },
        surface: '#FFFFFF',
        app: '#F7F8FA',
        'text-main': '#0F172A',
        'text-muted': '#64748B',
        'text-light': '#94A3B8',
      },
      borderRadius: {
        sm: '8px',
        md: '14px',
        lg: '20px',
        xl: '28px',
      },
      boxShadow: {
        card: '0 4px 12px rgba(15,23,42,0.03), 0 1px 3px rgba(15,23,42,0.02)',
        hover: '0 12px 32px rgba(124,58,237,0.08), 0 0 0 1px rgba(124,58,237,0.1)',
        glow: '0 20px 60px rgba(124,58,237,0.15)',
        nav: '0 8px 32px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        bounce: 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config
