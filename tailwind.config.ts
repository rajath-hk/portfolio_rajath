import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", md: "2.5rem" },
      screens: { "2xl": "1320px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        // Portfolio palette
        ink: "#150f26",
        night: "#1f1546",
        violet: "#6a45e6",
        lilac: "#cbb8f5",
        cream: "#fff3dd",
        sun: "#ffc93c",
        coral: "#ff6b57",
        mint: "#35c48f",
        pink: "#f2559b",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        display: ["Anton", "Impact", "Haettenschweiler", "Arial Narrow Bold", "sans-serif"],
        sans: ["Figtree", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      fontSize: {
        // Poster sizes for .shout, limited by width and height so pinned screens always fit
        mega: ["clamp(4.6rem, min(23vw, 19.5svh), 12.5rem)", { lineHeight: "0.94" }],
        huge: ["clamp(3.3rem, min(9vw, 17svh), 8rem)", { lineHeight: "0.96" }],
        title: ["clamp(3.2rem, min(7.3vw, 15svh), 6.9rem)", { lineHeight: "0.97" }],
        big: ["clamp(2.5rem, min(5.6vw, 11svh), 5rem)", { lineHeight: "0.98" }],
        mid: ["clamp(1.7rem, 2.4vw, 2.2rem)", { lineHeight: "1.02" }],
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    tailwindcssAnimate,
    // The pinned 3D chapters: side by side on wide screens, stacked on phones and upright tablets.
    plugin(({ addVariant }) => {
      addVariant("narrow", ["@media (max-width: 767px)", "@media (max-width: 1023px) and (orientation: portrait)"]);
      addVariant("wide", ["@media (min-width: 1024px)", "@media (min-width: 768px) and (orientation: landscape)"]);
      // A phone on its side.
      addVariant("short", "@media (max-height: 480px) and (orientation: landscape)");
    }),
  ],
} satisfies Config;
