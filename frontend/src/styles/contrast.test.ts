import { describe, expect, it } from "vitest";
import { tokens as t } from "./tokens";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = (hex: string) => { const [r, g, b] = rgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Colour of the glass surface (66% panel over a backdrop). */
const glassOver = (backdrop: string) => {
  const p = rgb(t.panel), b = rgb(backdrop);
  return "#" + p.map((c, i) => Math.round(c * 0.66 + b[i] * 0.34).toString(16).padStart(2, "0")).join("");
};

const text: [string, string, string][] = [
  ["body text on page", t.fg, t.ink], ["body text on neo surface", t.fg, t.panel], ["body text on hover surface", t.fg, t.raised],
  ["muted text on page", t.muted, t.ink], ["muted text on neo surface", t.muted, t.panel], ["muted text on hover surface", t.muted, t.raised],
  ["link text on neo surface", t.accentStrong, t.panel], ["link text on page", t.accentStrong, t.ink],
  ["primary button label", t.ink, t.accent], ["primary button label (hover)", t.ink, t.accentStrong],
  ["ok state text", t.ok, t.panel], ["warn state text", t.warn, t.panel], ["bad state text", t.bad, t.panel],
  ["text on glass over page", t.fg, glassOver(t.ink)], ["muted on glass over page", t.muted, glassOver(t.ink)],
  ["muted on glass over accent glow", t.muted, glassOver(t.accentDim)],
];

describe("WCAG AA contrast (4.5:1 for text)", () => {
  for (const [name, fg, bg] of text) it(`${name}: ${ratio(fg, bg).toFixed(2)}:1`, () => expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5));
  it("accent icons and focus rings meet 3:1 on surfaces", () => {
    expect(ratio(t.accent, t.panel)).toBeGreaterThanOrEqual(3);
    expect(ratio(t.accent, t.ink)).toBeGreaterThanOrEqual(3);
    expect(ratio(t.accentStrong, t.panel)).toBeGreaterThanOrEqual(3);
  });
  it("uses a single hue family (no stray second colour)", () => {
    const hue = (hex: string) => { const [r, g, b] = rgb(hex).map((x) => x / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (d === 0) return null; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
    for (const [k, v] of Object.entries(t)) { const h = hue(v); if (h !== null) expect(h, k).toBeGreaterThan(205), expect(h, k).toBeLessThan(235); }
  });
});
