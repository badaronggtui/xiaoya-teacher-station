/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFAF0',
        ink: '#2D2A26',
        subink: '#5C5147',
        mutink: '#8A7F70',
        line: '#F0E3C4',
        line2: '#E5D198',
        story: '#FFC857',
        coral: '#FF8C7A',
        sky: '#6BB6E0',
        wechat: '#07C160',
      },
      fontFamily: {
        display: ['Quicksand', 'Noto Sans SC', 'sans-serif'],
        sans: ['Noto Sans SC', 'Quicksand', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 28px rgba(60, 50, 30, 0.10)',
        card: '0 2px 10px rgba(60, 50, 30, 0.06)',
      },
    },
  },
  plugins: [],
};
