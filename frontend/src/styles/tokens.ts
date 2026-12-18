/**
 * Single source of truth for color. ONE hue family (blue). No second color is used anywhere.
 * State is conveyed by icon + label + fill style (never by color alone), so a semantic
 * red/green can be added later by changing only ok/warn/bad here.
 */
export const tokens = {
  ink: "#060A18",      // page background (void)
  panel: "#111832",    // neomorphic surface
  raised: "#1B2650",   // hover / pressed surface
  line: "#2A3668",     // hairlines
  fg: "#EAF0FF",       // primary text
  muted: "#9FB0DB",    // secondary text
  accent: "#5B8CFF",   // signal blue (actions, focus, energy)
  accentStrong: "#8CAEFF",
  accentDim: "#223070",
  neoHi: "#1C2755",    // neomorphic highlight shadow
  neoLo: "#03060F",    // neomorphic dark shadow
  // state shades (same hue family)
  ok: "#8CAEFF",
  warn: "#C3CFEE",
  bad: "#FFFFFF",
} as const;
