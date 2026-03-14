/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'apple-bg': '#FFFFFF',
        'apple-surface': '#F5F5F7',
        'apple-primary': '#1D1D1F',
        'apple-secondary': '#6E6E73',
        'apple-blue': '#0071E3',
        'apple-green': '#34C759',
        'apple-red': '#FF3B30',
        'apple-amber': '#FF9500',
      },
      fontFamily: {
        'dm-sans': ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        'apple': '12px',
        'apple-sm': '8px',
      },
      boxShadow: {
        'apple': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'apple-lg': '0 4px 12px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
}
