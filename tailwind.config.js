/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"Segoe UI Variable Text"', '"Segoe UI"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Cascadia Mono"', '"Cascadia Code"', 'Consolas', 'ui-monospace', 'monospace'],
      },
      colors: {
        // A single, restrained accent. The original saturated indigo is remapped to a
        // calmer ink-blue so every existing `indigo-*` class picks it up consistently.
        indigo: {
          50: '#f3f4fb',
          100: '#e7e9f7',
          200: '#cfd3ef',
          300: '#aab1e2',
          400: '#8189d2',
          500: '#5e68c8',
          600: '#4b55b8',
          700: '#3f4799',
          800: '#353b7c',
          900: '#2c3163',
          950: '#1b1e3d',
        },
        brand: {
          50: '#f3f4fb',
          100: '#e7e9f7',
          200: '#cfd3ef',
          300: '#aab1e2',
          400: '#8189d2',
          500: '#5e68c8',
          600: '#4b55b8',
          700: '#3f4799',
          800: '#353b7c',
          900: '#2c3163',
        },
      },
      borderRadius: {
        xl: '0.625rem',
        '2xl': '0.75rem',
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '60%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        pop: 'pop 260ms ease-out',
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(15 23 42 / 0.04)',
        DEFAULT: '0 1px 2px 0 rgb(15 23 42 / 0.05)',
        md: '0 1px 3px 0 rgb(15 23 42 / 0.06), 0 1px 2px -1px rgb(15 23 42 / 0.05)',
        lg: '0 4px 12px -2px rgb(15 23 42 / 0.08)',
      },
    },
  },
  plugins: [],
}
