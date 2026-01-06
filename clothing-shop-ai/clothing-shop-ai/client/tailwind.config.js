// tailwind.config.js
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}", // adjust if needed
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#f5faff',
          100: '#e0f2ff',
          200: '#b8e0ff',
          300: '#89caff',
          400: '#52aaff',
          500: '#1e90ff', // main primary
          600: '#1476d9',
          700: '#0f5eb3',
          800: '#0a468c',
          900: '#062f66',
        },
      },
    },
  },
  plugins: [],
}
