import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#07111f"
      },
      boxShadow: {
        soft: "0 24px 70px rgba(7, 17, 31, 0.22)"
      }
    }
  },
  plugins: []
};

export default config;
