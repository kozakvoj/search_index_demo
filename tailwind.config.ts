import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1b1a17",
        sand: "#f5f0e8",
        clay: "#fff6e8",
        accent: "#1d7f6e",
        accent2: "#e9682e",
        accent3: "#2f3a8f",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
      },
      boxShadow: {
        float: "0 18px 40px rgba(27, 26, 23, 0.18)",
      },
      borderRadius: {
        xl: "1.25rem",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.9)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        pop: "pop 320ms ease forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
