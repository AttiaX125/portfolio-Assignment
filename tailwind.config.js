/** @type {import('tailwindcss').Config} */
module.exports = {
  // Tell Tailwind where to look for classes
  content: [
    "./*.html",
    "./**/*.html",
    "./**/*.js",
  ],

  // Enable class-based dark mode (matches your JS)
  darkMode: "class",

  theme: {
    extend: {
      // Custom fonts (matches Google Fonts + your JS)
      fontFamily: {
        cairo: ["Cairo", "system-ui", "sans-serif"],
        tajawal: ["Tajawal", "system-ui", "sans-serif"],
        alexandria: ["Alexandria", "system-ui", "sans-serif"],
      },
    },
  },

  plugins: [],
};
