/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        prime: '#059669',
        sec:   '#047857',
        dark:     '#1F2937',
        darkBg:   '#111827',
        darkCard: '#1F2937',
        darkBorder:'#374151',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      fontSize: {
        '2xs': '0.65rem',
      },
      boxShadow: {
        'card': '0 1px 2px rgba(0,0,0,0.04), 0 1px 6px rgba(0,0,0,0.04)',
        'dropdown': '0 4px 16px rgba(0,0,0,0.10)',
        'modal': '0 8px 32px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
}
