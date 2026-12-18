import type { LucideIcon } from "lucide-react";

export default function EmptyState({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="neo-inset grid h-14 w-14 place-items-center"><Icon size={24} strokeWidth={1.6} className="text-accent-strong" aria-hidden /></span>
      <h2 className="mt-5 text-lg font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
