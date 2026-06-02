/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        emergency: { DEFAULT: '#DC2626', light: '#FEE2E2', text: '#991B1B' },
        urgent:    { DEFAULT: '#EA580C', light: '#FFEDD5', text: '#9A3412' },
        severe:    { DEFAULT: '#D97706', light: '#FEF3C7', text: '#92400E' },
        medium:    { DEFAULT: '#2563EB', light: '#DBEAFE', text: '#1E40AF' },
        triage:    { DEFAULT: '#16A34A', light: '#DCFCE7', text: '#166534' },
      },
    },
  },
  plugins: [],
}
