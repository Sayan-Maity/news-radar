/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        editorial: {
          ink: '#1f1f1f',
          vermilion: '#da4933',
          paper: '#fffefa',
          white: '#ffffff',
          rule: '#e4e0d8',
          muted: '#5c5a55',
        },
        brand: {
          50: '#fdf3f1',
          100: '#fbe5e1',
          200: '#f7cdc5',
          300: '#f0ab9e',
          400: '#e67865',
          500: '#da4933',
          600: '#c43b27',
          700: '#a32f1e',
          800: '#87291c',
          900: '#70261c',
          950: '#3d100a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
};
