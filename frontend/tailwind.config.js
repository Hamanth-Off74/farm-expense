/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        prime: '#10B981', // Emerald 500
        sec: '#059669', // Emerald 600
        dark: '#1F2937', // Gray 800
        darkBg: '#111827', // Gray 900
        darkCard: '#1F2937', // Gray 800
        darkBorder: '#374151', // Gray 700
      }
    },
  },
  plugins: [],
}
