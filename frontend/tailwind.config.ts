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
        cream: {
          DEFAULT: "#F0EBE3",
          light: "#F7F4EF",
          dark: "#E8E0D4",
          warm: "#E2D9CC",
        },
        espresso: {
          DEFAULT: "#1A1A1A",
          light: "#3D2B1F",
          muted: "#6B6560",
          soft: "#9B8D7C",
        },
        gold: {
          DEFAULT: "#B8945F",
          light: "#D4B882",
          dark: "#8A6D3B",
        },
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
