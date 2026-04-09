/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        snap: {
          bg: '#060910',
          surface: '#0d1117',
          card: '#161b27',
          border: '#1e2d45',
          cyan: '#22d3ee',
          violet: '#818cf8',
          emerald: '#34d399',
          amber: '#fbbf24',
          rose: '#fb7185'
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
};
