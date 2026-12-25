/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lato', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['Literata', 'Georgia', 'Cambria', 'serif'],
        display: ['Literata', 'Georgia', 'Cambria', 'serif'],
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
        // Core Desert Sun (#DC9750) + Dark Blue (#1E2640) luxury humanist palette
        navy: {
          DEFAULT: '#1E2640',
          50: '#F2F4F8',
          100: '#E2E6F0',
          200: '#C2C9DC',
          600: '#2E3A5E',
          700: '#252F4E',
          800: '#1E2640',
          900: '#171E33',
          950: '#111626',
        },
        gold: {
          DEFAULT: '#DC9750',
          50: '#FCF5EC',
          100: '#F7E7D2',
          200: '#EED0A8',
          400: '#E3A96B',
          500: '#DC9750',
          600: '#BF7C36',
          700: '#975E24',
        },
        // Secondary harmonized warm bronze-rose (replaces loud plum)
        burgundy: {
          DEFAULT: '#8C4A3A',
          50: '#FBF1EE',
          100: '#F3DBD4',
          500: '#A35A48',
          600: '#8C4A3A',
          700: '#6F382B',
        },
        verdigris: {
          DEFAULT: '#2B6E57',
          50: '#EEF6F3',
          100: '#D3E8E0',
        },
        oxide: {
          DEFAULT: '#A93A35',
          50: '#FBF0EF',
        },
        ivory: {
          DEFAULT: '#F7F6F3',
          50: '#FFFFFF',
          100: '#F7F6F3',
          200: '#EFECE6',
          300: '#E2DDD4',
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
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(30, 38, 64, 0.04)',
        card: '0 1px 3px rgba(30, 38, 64, 0.05), 0 1px 2px rgba(30, 38, 64, 0.03)',
        elevated: '0 14px 32px -10px rgba(30, 38, 64, 0.16), 0 3px 8px -2px rgba(30, 38, 64, 0.06)',
      },
    },
  },
  plugins: [],
};
