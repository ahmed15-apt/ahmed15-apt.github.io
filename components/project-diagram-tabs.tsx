"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProjectDiagramTabs({ diagram, title }: { diagram: string; title: string }) {
  const [active, setActive] = useState<"overview" | "diagram">("overview");
  return (
    <div className="col-span-full mt-2 overflow-hidden rounded border border-neutral-800 bg-black/80">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-800 px-3 py-2">
        <div className="flex gap-1" role="tablist" aria-label={`${title} views`}>
          <button role="tab" aria-selected={active === "overview"} onClick={() => setActive("overview")} className={cn("rounded px-3 py-1.5 text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white", active === "overview" && "bg-neutral-800 text-white")}>Overview</button>
          <button role="tab" aria-selected={active === "diagram"} onClick={() => setActive("diagram")} className={cn("rounded px-3 py-1.5 text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white", active === "diagram" && "bg-neutral-800 text-white")}>Interactive diagram</button>
        </div>
        <a href={`./diagrams/${diagram}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-violet-200 underline underline-offset-4">Open diagram ↗</a>
      </div>
      {active === "overview" ? (
        <p role="tabpanel" className="m-0 px-4 py-3 text-[10px] leading-5 text-neutral-400">Architecture view for {title}. Select “Interactive diagram” to explore the full Archify diagram.</p>
      ) : (
        <div role="tabpanel" className="h-[520px] bg-[#08090b] md:h-[620px]">
          <iframe title={`${title} interactive architecture diagram`} src={`./diagrams/${diagram}`} className="h-full w-full border-0" loading="lazy" />
        </div>
      )}
    </div>
  );
}
