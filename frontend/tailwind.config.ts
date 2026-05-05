import type { Config } from "tailwindcss";

function withOpacity(variable: string) {
  return `rgb(var(${variable}) / <alpha-value>)`;
}

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: withOpacity("--background"),
        foreground: withOpacity("--foreground"),
        card: { DEFAULT: withOpacity("--card"), foreground: withOpacity("--card-foreground") },
        popover: { DEFAULT: withOpacity("--popover"), foreground: withOpacity("--popover-foreground") },
        primary: { DEFAULT: withOpacity("--primary"), foreground: withOpacity("--primary-foreground") },
        secondary: { DEFAULT: withOpacity("--secondary"), foreground: withOpacity("--secondary-foreground") },
        muted: { DEFAULT: withOpacity("--muted"), foreground: withOpacity("--muted-foreground") },
        accent: { DEFAULT: withOpacity("--accent"), foreground: withOpacity("--accent-foreground") },
        destructive: { DEFAULT: withOpacity("--destructive"), foreground: withOpacity("--destructive-foreground") },
        border: withOpacity("--border"),
        input: withOpacity("--input"),
        ring: withOpacity("--ring"),
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};
export default config;
