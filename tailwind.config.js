/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        plano: {
          50: '#fbf8f3',
          100: '#f3eee6',
          200: '#d9cfc0',
          300: '#c3b9ab',
          400: '#a89b8a',
          500: '#82776b',
          600: '#665f56',
          700: '#524d45',
          800: '#34322f',
          900: '#24211e',
        },
        cobalto: {
          50: '#f7f3ed',
          100: '#eee7dc',
          200: '#d9cfc0',
          300: '#c4b8a7',
          400: '#a89b8a',
          500: '#8b6934',
          600: '#6b4a3a',
          700: '#594032',
          800: '#45352e',
          900: '#34322f',
        },
      },
    },
  },
  plugins: [],
};
