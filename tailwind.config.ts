import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        line: "rgb(var(--line-rgb) / <alpha-value>)",
        steel: "var(--theme-accent)",
        moss: "rgb(var(--muted-rgb) / <alpha-value>)",
        rust: "var(--theme-accent)"
      },
      boxShadow: {
        soft: "0 20px 60px rgba(15, 23, 42, 0.1)"
      }
    }
  },
  plugins: []
};

export default config;
