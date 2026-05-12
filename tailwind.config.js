/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#0D1117',
        green: {
          DEFAULT: '#0A4A2E',
          light: '#0D5C39',
          dark: '#082D1C',
        },
        gold: {
          DEFAULT: '#C9972B',
          light: '#E0A830',
          dark: '#A67820',
        },
        correct: '#00E676',
        wrong: '#E53935',
        surface: '#161B22',
        border: '#30363D',
        text: {
          primary: '#FFFFFF',
          secondary: '#8B949E',
          muted: '#6E7681',
        },
      },
      fontFamily: {
        cairo: ['Cairo-Bold', 'Cairo'],
        bebas: ['BebasNeue-Regular'],
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};
