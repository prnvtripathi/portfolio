"use client";

import { useEffect, useRef, useState } from "react";
import { departures, lineName, linesFor, projectStatus } from "@/data/transit";
import { Flap } from "./flap";

export function DeparturesBoard() {
  const ref = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStart(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="mt-10 overflow-hidden rounded-2xl bg-[#141412] px-4 py-3 font-mono text-[#f2eedf] sm:px-6 sm:py-4 dark:bg-black">
      <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#2c2b26] pb-2.5 text-xs text-[#9c977f] sm:grid-cols-[1fr_150px_100px]">
        <span>Project</span>
        <span className="hidden sm:block">Line</span>
        <span>Status</span>
      </div>
      <ul>
        {departures.map((p, i) => {
          const ids = linesFor(p);
          const status = projectStatus(p);
          const href = p.liveUrl ?? p.githubUrl;
          const row = (
            <>
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex shrink-0 gap-1">
                  {ids.map((id) => (
                    <span key={id} className="h-1.5 w-3 rounded-full" style={{ background: `var(--line-${id})` }} />
                  ))}
                </span>
                <span className="truncate">
                  <span className="sr-only">{p.name}</span>
                  <Flap text={p.name ?? ""} start={start} delay={i * 80} />
                </span>
              </span>
              <span className="hidden text-[#c9c4ae] sm:block">{ids.map((id) => lineName[id]).join(" · ") || "—"}</span>
              <span className={status === "live" ? "text-[#f0b53a]" : "text-[#9c977f]"}>{status}</span>
            </>
          );
          const cls =
            "grid grid-cols-[1fr_auto] items-center gap-4 border-b border-[#22211d] py-3 text-[14px] last:border-0 sm:grid-cols-[1fr_150px_100px] sm:text-[16px]";
          return (
            <li key={p.id}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} transition-colors hover:text-white focus-visible:outline-1`}>
                  {row}
                </a>
              ) : (
                <div className={cls}>{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
