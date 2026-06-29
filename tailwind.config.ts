import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B14",
        coal: "#13131E",
        steel: "#55556A",
        smoke: "#FAFAFF",
        gold: "#FF6B6B",
        "gold-soft": "#FFE8E8",
        mint: "#43D9AD"
      },
      boxShadow: {
        premium: "0 18px 60px rgba(0,0,0,0.18)"
      }
    }
  },
  plugins: []
};

export default config;
