import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#16233B",
          soft: "#4A5670",
          100: "#EEF1F6",
        },
        paper: {
          DEFAULT: "#FBF8F2",
          line: "#DED2B0",
          dark: "#F1EBDC",
        },
        redpen: {
          DEFAULT: "#B23A2E",
          dark: "#8F2C22",
          light: "#F3DAD6",
        },
        forest: {
          DEFAULT: "#3F6B4F",
          light: "#DCE9E0",
        },
      },
      fontFamily: {
        display: ["var(--font-source-serif)"],
        body: ["var(--font-inter)"],
        mono: ["var(--font-plex-mono)"],
      },
      boxShadow: {
        paper: "0 1px 2px rgba(22,35,59,0.06), 0 8px 24px rgba(22,35,59,0.08)",
      },
      backgroundImage: {
        "paper-lines":
          "repeating-linear-gradient(to bottom, transparent, transparent 34px, #DED2B0 35px)",
      },
    },
  },
  plugins: [],
};
export default config;
