/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E0707',
          light: '#3a1010',
          dark: '#120404',
        },
        accent: '#c0392b',
      },
    },
  },
  plugins: [],
};