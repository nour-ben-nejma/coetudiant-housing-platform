/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'airbnb-green': '#1A5632', // Dark Green
        'airbnb-light': '#2C7849', // Lighter Green
        'airbnb-dark': '#10361F', // Darker Green
        'airbnb-gold': '#FFD7DF' // Light Pink (Peony)
      }
    },
  },
  plugins: [],
  darkMode: 'class',
}