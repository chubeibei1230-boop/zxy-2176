/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
      colors: {
        wood: {
          50: '#fdf8ef',
          100: '#f5ecd6',
          200: '#e8d5a8',
          300: '#d4b678',
          400: '#c49a52',
          500: '#8B6914',
          600: '#7a5c10',
          700: '#654b0d',
          800: '#513c12',
          900: '#433215',
        },
        library: {
          green: '#2D5016',
          cream: '#F5F0E8',
          red: '#8B2500',
        },
      },
    },
  },
  plugins: [],
};
