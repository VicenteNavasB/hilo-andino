/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./src/dashboard/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        wool: "#EDE7D8",
        panel: "#FAF7EF",
        indigo: "#232C46",
        thread: "#3B4C7A",
        rust: "#A6432B",
        mustard: "#C99A3B",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
