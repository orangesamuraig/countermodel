/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        iris: { 50: '#f1f0ff', 100: '#e4e1ff', 200: '#cbc5ff', 300: '#a99fff', 400: '#8a7dff', 500: '#6d5dfc', 600: '#5a45ee', 700: '#4a36d2', 800: '#3d2fa9', 900: '#332b86' },
        mint: { 300: '#86efc0', 400: '#4ade9f', 500: '#22c983', 600: '#16a46b' },
        ink: { 900: '#0b0b12', 800: '#12121c', 700: '#1a1a27' },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        lift: '0 16px 40px -16px rgb(0 0 0 / 0.45)',
        glow: '0 10px 30px -10px rgb(109 93 252 / 0.75)',
      },
    },
  },
  plugins: [],
};
