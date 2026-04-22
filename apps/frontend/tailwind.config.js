/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#c89833',
          50: '#fdf8eb',
          100: '#f9edd0',
          200: '#f3d99e',
          300: '#edc26a',
          400: '#e5a840',
          500: '#c89833',
          600: '#a87a28',
          700: '#875c21',
          800: '#6f4a21',
          900: '#5e3e20',
        },
        dark: {
          DEFAULT: '#010405',
          100: '#1a1c2e',
          200: '#1e2035',
          300: '#24263d',
          400: '#2c2e45',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
