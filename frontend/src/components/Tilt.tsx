import { useRef, type ReactNode } from "react";

/** Subtle 3D tilt toward the pointer. No effect for touch or reduced motion. */
export default function Tilt({ children, className = "", max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !window.matchMedia("(pointer: coarse)").matches;
  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={(e) => {
        if (!enabled() || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ref.current.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * max * 2}deg`);
        ref.current.style.setProperty("--rx", `${-(((e.clientY - r.top) / r.height) - 0.5) * max * 2}deg`);
      }}
      onPointerLeave={() => { ref.current?.style.setProperty("--rx", "0deg"); ref.current?.style.setProperty("--ry", "0deg"); }}
    >
      {children}
    </div>
  );
}
