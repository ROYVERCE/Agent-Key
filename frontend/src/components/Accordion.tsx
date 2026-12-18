import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Faq } from "../site/faq";

export default function Accordion({ items, idPrefix = "faq" }: { items: Faq[]; idPrefix?: string }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="space-y-4">
      {items.map((f, i) => {
        const open = openIdx === i;
        return (
          <div key={f.q} className="neo">
            <h3>
              <button className="flex min-h-[56px] w-full items-center justify-between gap-4 rounded-[20px] px-5 py-4 text-left font-medium"
                aria-expanded={open} aria-controls={`${idPrefix}-p${i}`} id={`${idPrefix}-b${i}`} onClick={() => setOpenIdx(open ? null : i)}>
                {f.q}
                <ChevronDown size={18} aria-hidden className={`shrink-0 text-accent-strong transition-transform duration-300 ease-smooth ${open ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div id={`${idPrefix}-p${i}`} role="region" aria-labelledby={`${idPrefix}-b${i}`}
              className={`grid transition-[grid-template-rows] duration-300 ease-smooth ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden"><p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
