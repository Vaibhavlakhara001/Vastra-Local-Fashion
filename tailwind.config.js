/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F8F4EC',
          200: '#EFE6D5',
          300: '#E2D2B5',
        },
        charcoal: {
          700: '#33312E',
          800: '#242220',
          900: '#181715',
          950: '#0F0E0D',
        },
        terracotta: {
          50: '#FDF3F0',
          100: '#FAE3DC',
          200: '#F4C5B8',
          500: '#C45335',
          600: '#AD4125',
          700: '#8F331C',
          800: '#722716',
        },
        maroon: {
          600: '#7C2332',
          700: '#641A27',
          800: '#4E131E',
        },
        gold: {
          500: '#C59B43',
          600: '#A67E2B',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
