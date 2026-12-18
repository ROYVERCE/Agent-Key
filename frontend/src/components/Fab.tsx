import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bot, FileCheck2, Plus, TerminalSquare } from "lucide-react";

const actions = [
  { to: "/app/agents?new=1", label: "Register an agent", icon: Bot },
  { to: "/app/permissions?new=1", label: "Create a permission", icon: FileCheck2 },
  { to: "/app/developer", label: "Verify via API", icon: TerminalSquare },
];

/** Floating action button with a glass speed dial. Escape / outside click / navigation closes it. */
export default function Fab() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key); document.addEventListener("mousedown", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", click); };
  }, [open]);

  return (
    <div ref={ref} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      {open && (
        <ul id="fab-menu" aria-label="Quick actions" className="glass sheet-in w-64 rounded-2xl p-2">
          {actions.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link to={to} className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 hover:bg-raised">
                <span className="neo-inset grid h-9 w-9 place-items-center rounded-xl"><Icon size={17} className="text-accent-strong" aria-hidden /></span>{label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <button ref={btn} className="btn-primary !h-14 !w-14 !rounded-full !p-0" aria-label={open ? "Close quick actions" : "Open quick actions"} aria-expanded={open} aria-controls="fab-menu" onClick={() => setOpen((o) => !o)}>
        <Plus size={26} aria-hidden className={`transition-transform duration-300 ease-smooth ${open ? "rotate-45" : ""}`} />
      </button>
    </div>
  );
}
