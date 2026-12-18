import { Link } from "react-router-dom";

export function KeyMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="AGENTKEY logo">
      <rect width="64" height="64" rx="16" fill="#111832" />
      <rect x="1" y="1" width="62" height="62" rx="15" fill="none" stroke="#2A3668" />
      <circle cx="25" cy="32" r="9" fill="none" stroke="#5B8CFF" strokeWidth="5" />
      <path d="M34 32h20M46 32v8M54 32v6" stroke="#5B8CFF" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Brand({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 rounded-lg" aria-label="AGENTKEY home">
      <KeyMark />
      <span className="font-display text-lg font-bold tracking-tight">AGENTKEY</span>
    </Link>
  );
}
