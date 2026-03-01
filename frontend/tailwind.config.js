/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0F172A', // slate-900
          800: '#1E293B', // slate-800
          700: '#334155', // slate-700
        },
        primary: {
          500: '#3B82F6', // blue-500
          600: '#2563EB', // blue-600
        }
      }
    },
  },
  plugins: [],
}
