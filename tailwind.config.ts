import type { Config } from "tailwindcss";

/**
 * Titan Games – Design-Tokens
 *
 * Studio-Ebene: gebürstetes Titan (hell) + Graphit (Tinte).
 * Signatur: die Anlauffarben von erhitztem Titan (Gold → Bronze → Violett → Blau).
 * Spiel-Ebene: jedes Spiel bringt seine eigene Welt über CSS-Variablen mit
 * (siehe `--g-*` in globals.css und `theme` in content/games.ts).
 */
const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./content/**/*.{ts,tsx}", "./views/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "640px", md: "800px", lg: "1080px", xl: "1320px" },
    extend: {
      colors: {
        // Studio-Farben: wechseln mit dem Design (hell/dunkel), siehe :root in globals.css
        titan: {
          50: "rgb(var(--titan-50) / <alpha-value>)",
          100: "rgb(var(--titan-100) / <alpha-value>)",
          200: "rgb(var(--titan-200) / <alpha-value>)",
          300: "rgb(var(--titan-300) / <alpha-value>)",
          600: "rgb(var(--titan-600) / <alpha-value>)",
          700: "rgb(var(--titan-700) / <alpha-value>)",
        },
        graphite: "rgb(var(--graphite) / <alpha-value>)",
        // Feste Farben, die sich nie ändern (Footer, Logo-Kacheln)
        alu: {
          50: "#F1F3F4",
          100: "#E6E9EB",
          200: "#D5D9DC",
          300: "#BCC2C6",
          400: "#8E979E",
          ink: "#1A1E22",
          deep: "#0E1113",
        },
        heat: {
          gold: "#CFA243",
          bronze: "#A85E36",
          violet: "#5E46A0",
          blue: "#2B67B0",
        },
        g: {
          bg: "color-mix(in srgb, var(--g-bg) calc(<alpha-value> * 100%), transparent)",
          surface: "color-mix(in srgb, var(--g-surface) calc(<alpha-value> * 100%), transparent)",
          line: "color-mix(in srgb, var(--g-line) calc(<alpha-value> * 100%), transparent)",
          fg: "color-mix(in srgb, var(--g-fg) calc(<alpha-value> * 100%), transparent)",
          muted: "color-mix(in srgb, var(--g-muted) calc(<alpha-value> * 100%), transparent)",
          accent: "color-mix(in srgb, var(--g-accent) calc(<alpha-value> * 100%), transparent)",
          "accent-ink": "color-mix(in srgb, var(--g-accent-ink) calc(<alpha-value> * 100%), transparent)",
          "accent-text": "color-mix(in srgb, var(--g-accent-text) calc(<alpha-value> * 100%), transparent)",
        },
      },
      fontFamily: {
        sans: ['"Archivo Variable"', "Archivo", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Klassische Skala (Bringhurst), Basis 17px
        xs: ["0.8125rem", { lineHeight: "1.45" }],
        sm: ["0.9375rem", { lineHeight: "1.55" }],
        base: ["1.0625rem", { lineHeight: "1.65" }],
        lg: ["1.3125rem", { lineHeight: "1.5" }],
        xl: ["1.625rem", { lineHeight: "1.3" }],
        "2xl": ["2.125rem", { lineHeight: "1.15" }],
        "3xl": ["2.75rem", { lineHeight: "1.05" }],
        "4xl": ["3.75rem", { lineHeight: "1" }],
        "5xl": ["5.25rem", { lineHeight: "0.95" }],
      },
      maxWidth: { prose: "38rem", page: "84rem" },
      backgroundImage: {
        heat: "linear-gradient(90deg, #CFA243 0%, #A85E36 34%, #5E46A0 68%, #2B67B0 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
