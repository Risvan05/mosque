/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17221F',
        limestone: {
          DEFAULT: '#F6F2E9',
          dim: '#EDE7D8',
        },
        teal: {
          deep: '#0E3B36',
          mid: '#1D5C54',
          soft: '#DCE7E2',
        },
        brass: {
          DEFAULT: '#B98A2E',
          soft: '#E7D4A6',
        },
        sage: '#8FA396',
        rose: '#B4553F',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        none: 'none',
      },
      borderRadius: {
        sm: '2px',
        DEFAULT: '4px',
        md: '6px',
      },
    },
  },
  plugins: [],
}
