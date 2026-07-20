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
      keyframes: {
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'toast-in': 'toast-in 0.25s ease-out',
        'fade-up': 'fade-up 0.4s ease-out both',
        'fade-in': 'fade-in 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};
