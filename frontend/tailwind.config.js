/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#101D35',
          blue: '#174A78',
          orange: '#F28C28',
          'orange-hover': '#d97819',
          bg: '#F4F6F9',
          text: '#1C2635',
          muted: '#697586',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 29, 53, 0.06), 0 1px 2px rgba(16, 29, 53, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(16, 29, 53, 0.08), 0 4px 10px -2px rgba(16, 29, 53, 0.04)',
      },
    },
  },
  plugins: [],
};
