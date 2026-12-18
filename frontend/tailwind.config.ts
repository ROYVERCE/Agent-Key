import type { Config } from "tailwindcss";
import { tokens as t } from "./src/styles/tokens";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: t.ink, panel: t.panel, raised: t.raised, line: t.line, fg: t.fg, muted: t.muted,
        accent: { DEFAULT: t.accent, strong: t.accentStrong, dim: t.accentDim },
        neo: { hi: t.neoHi, lo: t.neoLo },
        ok: t.ok, warn: t.warn, bad: t.bad,
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      transitionTimingFunction: { smooth: "cubic-bezier(.2,.8,.2,1)" },
    },
  },
  plugins: [],
} satisfies Config;
