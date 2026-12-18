/**
 * Tech art: the AGENTKEY control plane as a hub. Energy (dashed paths) flows from the owner's
 * sign-in into the control plane and out to the products that verify it. One hue, no text under 12px.
 */
export default function HeroArt() {
  const node = (x: number, y: number, label: string, glyph: React.ReactNode) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-54" y="-34" width="108" height="68" rx="18" fill="#111832" stroke="#2A3668" />
      <g transform="translate(-9 -20)" stroke="#8CAEFF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">{glyph}</g>
      <text x="0" y="22" textAnchor="middle" fill="#EAF0FF" fontSize="13" fontFamily="IBM Plex Sans, sans-serif">{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 560 440" className="h-auto w-full" role="img"
      aria-label="Diagram: the owner's sign-in issues a signed permission, the AGENTKEY control plane records it, and your product and the AI agent check it before acting.">
      <defs>
        <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#5B8CFF" stopOpacity=".38" /><stop offset="100%" stopColor="#5B8CFF" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="280" cy="220" r="150" fill="url(#hubGlow)" />
      {[70, 108, 146].map((r, i) => <circle key={r} cx="280" cy="220" r={r} fill="none" stroke="#2A3668" strokeDasharray={i === 1 ? "3 7" : undefined} />)}
      <circle cx="280" cy="220" r="64" className="pulse-ring" fill="none" stroke="#5B8CFF" strokeWidth="2" />

      <g fill="none" strokeLinecap="round">
        <path d="M110 110 C 170 120, 200 170, 240 200" stroke="#5B8CFF" strokeWidth="2" className="flow" />
        <path d="M320 200 C 370 170, 400 120, 450 110" stroke="#5B8CFF" strokeWidth="2" className="flow" />
        <path d="M120 340 C 180 320, 210 260, 244 238" stroke="#5B8CFF" strokeWidth="2" className="flow" />
        <path d="M316 238 C 360 262, 400 320, 440 340" stroke="#5B8CFF" strokeWidth="2" className="flow" />
      </g>

      <g transform="translate(280 220)">
        <circle r="46" fill="#111832" stroke="#5B8CFF" strokeWidth="2" />
        <circle cx="-8" cy="0" r="12" fill="none" stroke="#5B8CFF" strokeWidth="5" />
        <path d="M4 0h24M20 0v10M28 0v8" stroke="#5B8CFF" strokeWidth="5" strokeLinecap="round" fill="none" />
        <text y="74" textAnchor="middle" fill="#9FB0DB" fontSize="13" fontFamily="IBM Plex Sans, sans-serif">AGENTKEY control</text>
      </g>

      {node(90, 100, "Owner sign-in", <><circle cx="10" cy="5" r="4" /><path d="M2 19c0-4 3.6-7 8-7s8 3 8 7" /></>)}
      {node(470, 100, "Your service", <><rect x="-1" y="2" width="20" height="14" rx="3" /><path d="M5 20h8" /></>)}
      {node(100, 350, "Signed permission", <><path d="M3 2h10l5 5v11H3z" /><path d="M7 12l3 3 5-6" /></>)}
      {node(460, 350, "AI agent", <><rect x="1" y="5" width="18" height="13" rx="4" /><circle cx="7" cy="11" r="1.2" /><circle cx="13" cy="11" r="1.2" /><path d="M10 5V2" /></>)}
    </svg>
  );
}
