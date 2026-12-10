/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src-ui/**/*.{js,ts,jsx,tsx}",
    "./drawer.html"
  ],
  theme: {
    extend: {
      colors: {
        background: '#111412',
        surface: 'rgba(25, 29, 26, 0.94)',
        accent: '#B9C7A6',
        success: '#9CB996',
        ollumi: {
          bg: '#08090B',
          card: '#151619',
          surface: '#202226',
          border: 'rgba(255, 255, 255, 0.08)',
          gold: '#D6A63C',
          'gold-muted': 'rgba(214, 166, 60, 0.15)',
          blue: '#6E8EAF',
          green: '#45C99A',
          pink: '#D46EAC',
          text: '#F5F5F5',
          muted: '#929397',
        },
      },
      borderRadius: {
        'notch-outer': '28px',
        'notch-card': '22px',
      },
      boxShadow: {
        'glow-gold': '0 0 35px -5px rgba(214, 166, 60, 0.25)',
        'glow-card': '0 20px 40px -15px rgba(0, 0, 0, 0.7)',
      }
    },
  },
  plugins: [],
}
