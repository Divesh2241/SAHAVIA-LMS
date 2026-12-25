/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Source Sans 3"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        surface: 'hsl(var(--surface))',
        'surface-muted': 'hsl(var(--surface-muted))',
        navy: {
          DEFAULT: '#1E2430',
          50: '#F2F4F7',
          100: '#E4E7EC',
          200: '#D0D5DD',
          600: '#344054',
          700: '#27303F',
          800: '#1E2430',
          900: '#151A23',
          950: '#0E1218',
        },
        gold: {
          DEFAULT: '#C58B16',
          50: '#FCF6E8',
          100: '#F7E7C4',
          200: '#EED08E',
          400: '#DAA12E',
          500: '#C58B16',
          600: '#A3700B',
          700: '#7E5508',
        },
        burgundy: {
          DEFAULT: '#7A1648',
          50: '#F9ECF2',
          100: '#F0D0DF',
          500: '#981F5B',
          600: '#7A1648',
          700: '#5F1038',
        },
        verdigris: {
          DEFAULT: '#1B6B46',
          50: '#ECF6F1',
          100: '#CEE7DA',
        },
        oxide: {
          DEFAULT: '#B42318',
          50: '#FEF3F2',
        },
        ivory: {
          DEFAULT: '#F5F6F8',
          50: '#FFFFFF',
          100: '#F5F6F8',
          200: '#ECEEF2',
          300: '#DDE1E8',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 3px)',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(16, 24, 40, 0.04)',
        card: '0 1px 2px rgba(16, 24, 40, 0.05)',
        elevated: '0 12px 28px -8px rgba(16, 24, 40, 0.14), 0 2px 6px -1px rgba(16, 24, 40, 0.06)',
      },
    },
  },
  plugins: [],
};
