import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background:             'hsl(var(--background))',
        foreground:             'hsl(var(--foreground))',
        card:                   'hsl(var(--card))',
        'card-foreground':      'hsl(var(--card-foreground))',
        primary:                'hsl(var(--primary))',
        'primary-foreground':   'hsl(var(--primary-foreground))',
        secondary:              'hsl(var(--secondary))',
        'secondary-foreground': 'hsl(var(--secondary-foreground))',
        muted:                  'hsl(var(--muted))',
        'muted-foreground':     'hsl(var(--muted-foreground))',
        accent:                 'hsl(var(--accent))',
        'accent-foreground':    'hsl(var(--accent-foreground))',
        destructive:            'hsl(var(--destructive))',
        border:                 'hsl(var(--border))',
        input:                  'hsl(var(--input))',
        ring:                   'hsl(var(--ring))',
        'status-active':        'hsl(var(--status-active))',
        'status-waiting':       'hsl(var(--status-waiting))',
        'status-done':          'hsl(var(--status-done))',
      },
      borderRadius: {
        sm:   'calc(var(--radius) - 6px)',   /* 8px  */
        md:   'calc(var(--radius) - 2px)',   /* 11px */
        lg:   'var(--radius)',               /* 14px */
        xl:   'calc(var(--radius) + 4px)',   /* 18px */
        '2xl':'calc(var(--radius) + 8px)',   /* 22px */
        '3xl':'calc(var(--radius) + 14px)',  /* 28px */
      },
      boxShadow: {
        /* Layered, Apple-style shadows */
        'card':    '0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.05)',
        'card-md': '0 2px 6px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.07)',
        'card-lg': '0 4px 12px rgba(0,0,0,0.08), 0 16px 40px rgba(0,0,0,0.09)',
        'modal':   '0 20px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08)',
        'btn':     '0 1px 2px rgba(0,0,0,0.10), 0 0 0 0.5px rgba(0,0,0,0.06)',
        'btn-primary': '0 1px 3px rgba(0,122,255,0.30), 0 4px 12px rgba(0,122,255,0.20)',
        'header':  '0 1px 0 rgba(0,0,0,0.05)',
        'inner':   'inset 0 1px 2px rgba(0,0,0,0.06)',
      },
      ringWidth: {
        '3': '3px',
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', "'SF Pro Display'",
          "'Helvetica Neue'", 'Arial', 'sans-serif',
        ],
      },
      backdropBlur: {
        xs:   '4px',
        '3xl':'40px',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'apple':  'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      keyframes: {
        shimmer: {
          '0%'  : { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
}

export default config
