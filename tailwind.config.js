/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Instrument Sans', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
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
          DEFAULT: '#0E1A3F',
          50: '#EEF1F7',
          100: '#D4DCEB',
          200: '#ABB8D6',
          600: '#1D2F6B',
          700: '#152555',
          800: '#0E1A3F',
          900: '#09112C',
          950: '#060A1D',
        },
        gold: {
          DEFAULT: '#C98A12',
          50: '#FCF7EA',
          100: '#F7E8C2',
          200: '#EED28A',
          400: '#DCA22C',
          500: '#C98A12',
          600: '#A66F0B',
          700: '#7D5308',
        },
        burgundy: {
          DEFAULT: '#7E1946',
          50: '#F9EDF3',
          100: '#EFCEDE',
          500: '#981F55',
          600: '#7E1946',
          700: '#601134',
        },
        verdigris: {
          DEFAULT: '#1D6B4B',
          50: '#EDF6F2',
          100: '#CFE7DC',
        },
        oxide: {
          DEFAULT: '#A62C2B',
          50: '#FBF0EF',
        },
        ivory: {
          DEFAULT: '#F4F1EA',
          50: '#FFFDF9',
          100: '#F4F1EA',
          200: '#EAE5D9',
          300: '#DDD6C7',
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
        md: 'calc(var(--radius) - 1px)',
        sm: 'calc(var(--radius) - 2px)',
      },
      boxShadow: {
        subtle: '0 1px 0 0 rgba(14, 26, 63, 0.04), inset 0 1px 0 0 rgba(255, 255, 255, 0.7)',
        card: '0 1px 2px rgba(14, 26, 63, 0.04), 0 0 0 1px rgba(14, 26, 63, 0.02), inset 0 1px 0 rgba(255, 255, 255, 0.75)',
        elevated: '0 18px 42px -12px rgba(9, 17, 44, 0.22), 0 4px 12px -4px rgba(9, 17, 44, 0.08)',
      },
    },
  },
  plugins: [],
};
