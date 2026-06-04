import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f7f8fb",
        foreground: "#172033",
        border: "#dfe4ee",
        muted: "#64748b",
        primary: "#0f766e",
        accent: "#b45309",
        danger: "#b91c1c"
      },
      boxShadow: {
        panel: "0 8px 30px rgba(23, 32, 51, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
