/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1C1B19",       // charcoal — primary text / dark shell
        steel: "#3A3D3E",     // counter steel — secondary dark surfaces
        paper: "#F1F3EF",     // ticket paper — light background (sage-white, not cream)
        rail: "#E4E7E1",      // slightly deeper paper for card rails
        fire: "#C4432B",      // brick-red — live / urgent / "on the pass" accent
        brass: "#B08D57",     // brass — premium / AI accent
        mint: "#4C8567",      // pass-complete green
        line: "#D8DBD3",      // hairline dividers on paper
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        ticket: "2px",
      },
    },
  },
  plugins: [],
};
