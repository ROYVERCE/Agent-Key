import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export const LEGAL_UPDATED = "18 December 2026";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated {LEGAL_UPDATED}</p>
      <div className="neo mt-8 space-y-10 p-6 sm:p-10">{children}</div>
      <p className="mt-6 text-sm text-muted">Questions about this page? <Link to="/contact" className="text-accent-strong underline underline-offset-2">Contact us</Link>.</p>
    </article>
  );
}
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28">
      <h2 id={`${id}-h`} className="text-xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-muted [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-fg">{children}</div>
    </section>
  );
}
