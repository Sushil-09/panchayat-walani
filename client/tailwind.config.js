/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gov: {
          indigo: '#24146b',
          indigoDark: '#1a0e4f',
          indigoLight: '#36228f',
          // #b85000 achieves 5.02:1 contrast with white (WCAG AA compliant)
          saffron: '#b85000',
          saffronLight: '#ff9933',
          green: '#138808',
          greenDark: '#0f6a06',
          surface: '#f5f6fa',
          border: '#d9dce8',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Devanagari"', '"Noto Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
