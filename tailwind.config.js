/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'Geist',
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          primary: '#111827',
          accent: '#2563EB',
          'accent-bright': '#3B82F6',
          border: '#E5E7EB',
          'border-dark': '#26292E',
          bg: '#FFFFFF',
          surface: '#F8F8F8',
          'dark-bg': '#111315',
          'dark-surface': '#1B1D20',
        },
      },
      spacing: {
        header: '72px',
        drawer: '420px',
      },
      transitionDuration: {
        drawer: '220ms',
        marker: '150ms',
        hover: '100ms',
      },
    },
  },
  plugins: [],
};
