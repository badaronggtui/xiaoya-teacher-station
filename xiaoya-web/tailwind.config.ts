import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8F6F2",
        surface: "#FFFFFF",
        ink: "#2D2A26",
        ink2: "#5C5147",
        ink3: "#9A8F82",
        sage: "#6BA8A0",
        sageDeep: "#3E7C73",
        honey: "#D4A574",
        rose: "#C99996",
        border: "#DAD2C4",
      },
      fontFamily: {
        sans: ["var(--font-noto-sans-sc)", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "system-ui", "sans-serif"],
        hand: ["var(--font-caveat)", "cursive"],
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(45,42,38,0.04), 0 2px 8px rgba(45,42,38,0.05)",
        soft: "0 1px 3px rgba(45,42,38,0.06)",
      },
      maxWidth: {
        canvas: "1440px",
      },
    },
  },
  plugins: [],
};

export default config;
