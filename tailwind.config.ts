import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./frontend/components/**/*.{ts,tsx}", "./backend/lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        purple: {
          950: "#170b28",
          900: "#231239",
          800: "#391c5c",
          700: "#4f2980",
        },
        emerald: {
          950: "#051d15",
          900: "#0a3226",
          800: "#0f4736",
          700: "#166049",
        },
        cobalt: {
          950: "#060f28",
          900: "#0a1a42",
          800: "#102a66",
          700: "#1c4fb0",
        },
        gold: {
          100: "#fdf3d0",
          200: "#f9e29b",
          300: "#f3d266",
          400: "#eabe3a",
          500: "#d9a51f",
          600: "#b3821a",
          700: "#8a6314",
        },
        ink: {
          950: "#120b1d",
          900: "#1b122a",
          800: "#1e1630",
          700: "#2a2140",
        },
        bone: "#f4efe4",
        // Light, friendly theme for the admin and the client portal.
        paper: "#faf6ee",
        line: "#e8dfcf",
        plum: { 900: "#2b1d3f", 800: "#3a2a52", 700: "#4d3a68", 500: "#6f6385", 100: "#efe9f5" },
      },
      fontFamily: {
        display: ["var(--font-serif)", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        brand: ["var(--font-brand)", "sans-serif"],
      },
      backgroundImage: {
        "gold-metal": "linear-gradient(165deg, #b3821a 0%, #eabe3a 55%, #d9a51f 100%)",
        "gold-line": "linear-gradient(90deg, transparent, #f3d266, #eabe3a, #f3d266, transparent)",
      },
      letterSpacing: {
        widest2: "0.35em",
      },
      transitionTimingFunction: {
        luxe: "cubic-bezier(0.22, 1, 0.36, 1)",
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
        curtain: "cubic-bezier(0.76, 0, 0.24, 1)",
      },
      keyframes: {
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        "float-y": { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        "scroll-cue": {
          "0%": { transform: "scaleY(0)", transformOrigin: "top" },
          "45%": { transform: "scaleY(1)", transformOrigin: "top" },
          "55%": { transform: "scaleY(1)", transformOrigin: "bottom" },
          "100%": { transform: "scaleY(0)", transformOrigin: "bottom" },
        },
        "progress-fill": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: {
        "spin-slow": "spin-slow 22s linear infinite",
        "float-y": "float-y 6s ease-in-out infinite",
        "scroll-cue": "scroll-cue 2.4s cubic-bezier(0.76,0,0.24,1) infinite",
        marquee: "marquee 70s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
