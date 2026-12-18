import { useEffect } from "react";

/**
 * Spatial layer: a perspective grid plane plus two soft depth orbs that shift slightly with the pointer.
 * Pure decoration (aria-hidden). Disabled for reduced-motion and touch devices.
 */
export default function SpatialBackground() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;
    let raf = 0;
    const root = document.documentElement;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.style.setProperty("--px", String(((e.clientX / window.innerWidth) - 0.5) * 24));
        root.style.setProperty("--py", String(((e.clientY / window.innerHeight) - 0.5) * 16));
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden stage">
      <div className="depth absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-40 blur-3xl" style={{ ["--d" as string]: 1.4, background: "radial-gradient(circle, #223070, transparent 70%)" }} />
      <div className="depth absolute -bottom-52 -right-40 h-[38rem] w-[38rem] rounded-full opacity-30 blur-3xl" style={{ ["--d" as string]: -1.1, background: "radial-gradient(circle, #5B8CFF, transparent 70%)" }} />
      <div
        className="absolute inset-x-[-20%] bottom-[-10%] h-[60%] opacity-[.22]"
        style={{
          transform: "rotateX(62deg)", transformOrigin: "50% 100%",
          backgroundImage: "linear-gradient(#5B8CFF33 1px, transparent 1px), linear-gradient(90deg, #5B8CFF33 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "linear-gradient(to top, #000 10%, transparent 85%)", WebkitMaskImage: "linear-gradient(to top, #000 10%, transparent 85%)",
        }}
      />
    </div>
  );
}
