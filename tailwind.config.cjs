/**
 * Tailwind CSS configuration – minimal setup for the project.
 * Uses Tailwind v4 (installed via @tailwindcss/vite).
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
