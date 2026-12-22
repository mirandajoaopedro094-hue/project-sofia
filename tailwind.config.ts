import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Ambiente veterinário
        floresta: { 950: "#101B16", 800: "#233B30", 500: "#667D6C", 300: "#AAB5A8" },
        marfim: { 100: "#F7F5EF", 200: "#EAE7DC" },
        // Ambiente Praxe / dark academia
        carvao: { 950: "#101010", 900: "#1C1B1A", 800: "#302D2B" },
        bordo: "#632E3C",
        prata: "#B3AAA0",
        pergaminho: "#E8E2D8",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
