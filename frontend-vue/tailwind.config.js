/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        'primary-hover': '#1d4ed8',
        'primary-soft': '#eff6ff',
        'primary-light': '#dbeafe',
        navy: '#0f172a',
        success: '#16a34a',
        'success-bg': '#f0fdf4',
        warning: '#d97706',
        'warning-bg': '#fffbeb',
        danger: '#dc2626',
      },
    },
  },
  plugins: [],
}
