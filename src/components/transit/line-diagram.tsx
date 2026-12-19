"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { LineId } from "@/data/transit";

export type DiagramProject = {
  id: number | string;
  name: string;
  description: string;
  skills: string[];
  liveUrl?: string;
  githubUrl?: string;
  image?: string;
  status: "live" | "archived" | "source" | "private";
  lines: LineId[];
};

const LINES: { id: LineId; name: string }[] = [
  { id: "ts", name: "TypeScript" },
  { id: "go", name: "Go" },
  { id: "py", name: "Python" },
  { id: "api", name: "APIs" },
];

type Stop = { y: number; lines: LineId[] };

/**
 * Every project as a strip map: one lane per stack, a stop on each lane the
 * project rides, and a capsule across lanes for interchanges.
 */
export function LineDiagram({ projects }: { projects: DiagramProject[] }) {
  const [active, setActive] = useState<LineId | null>(null);
  const [query, setQuery] = useState("");
  const [stops, setStops] = useState<Stop[]>([]);
  const [lanes, setLanes] = useState(88);
  const [drawKey, setDrawKey] = useState(0);
  const [height, setHeight] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const heads = useRef(new Map<DiagramProject["id"], HTMLHeadingElement>());

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (!active || p.lines.includes(active)) &&
        (!q || [p.name, p.description, ...p.skills].some((v) => v.toLowerCase().includes(q))),
    );
  }, [projects, active, query]);

  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    setLanes(parseFloat(getComputedStyle(el).getPropertyValue("--lanes")) || 88);
    setHeight(el.offsetHeight);
    setStops(
      shown.map((p) => {
        const h = heads.current.get(p.id)!.getBoundingClientRect();
        return { y: h.top - top + h.height / 2, lines: p.lines };
      }),
    );
  }, [shown]);

  useLayoutEffect(() => {
    measure();
    setDrawKey((k) => k + 1);
  }, [measure]);

  useEffect(() => {
    const ro = new ResizeObserver(() => measure());
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [measure]);

  const gap = (lanes - 26) / LINES.length;
  const laneX = (id: LineId) => 8 + gap * (LINES.findIndex((l) => l.id === id) + 0.5);
  const count = shown.length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-7">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by line">
          <Chip pressed={!active} onClick={() => setActive(null)}>
            All lines
          </Chip>
          {LINES.map((l) => (
            <Chip key={l.id} pressed={active === l.id} onClick={() => setActive(active === l.id ? null : l.id)} line={l.id}>
              {l.name}
            </Chip>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Where to?"
          aria-label="Search projects"
          className="h-10 w-full rounded-full border border-border bg-transparent px-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--line-ts)] sm:w-[280px]"
        />
      </div>
      <p className="mt-5 font-mono text-[13px] text-muted-foreground" aria-live="polite">
        {count} {count === 1 ? "stop" : "stops"}
        {active ? ` on the ${LINES.find((l) => l.id === active)!.name} line` : " across four lines"}
      </p>

      <div ref={box} className="relative [--lanes:66px] md:[--lanes:88px]">
        <svg key={drawKey} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 overflow-visible" width={lanes} height={height}>
          {LINES.map((l) => {
            const ys = stops.filter((s) => s.lines.includes(l.id)).map((s) => s.y);
            if (ys.length < 2) return null;
            return (
              <path
                key={l.id}
                className="transit-line"
                pathLength={1}
                stroke={`var(--line-${l.id})`}
                strokeWidth={8}
                d={`M${laneX(l.id)} ${ys[0]} V${ys[ys.length - 1]}`}
              />
            );
          })}
          {stops.map((s, i) => {
            const xs = s.lines.map(laneX);
            if (!xs.length) return null;
            const style = { animationDelay: `${Math.min(i * 40, 700)}ms`, transformBox: "fill-box" as const, transformOrigin: "center" };
            const a = Math.min(...xs);
            const b = Math.max(...xs);
            return xs.length === 1 ? (
              <circle key={i} className="transit-station fill-background stroke-foreground" strokeWidth={3} cx={a} cy={s.y} r={9} style={style} />
            ) : (
              <rect key={i} className="transit-station fill-background stroke-foreground" strokeWidth={3} x={a - 10} y={s.y - 10} width={b - a + 20} height={20} rx={10} style={style} />
            );
          })}
        </svg>

        {shown.map((p) => (
          <article key={p.id} className="grid grid-cols-[var(--lanes)_1fr]">
            <div />
            <div className="grid gap-x-8 gap-y-2 border-b border-border pb-8 pt-7 md:grid-cols-[1fr_auto]">
              <div>
                <h2
                  ref={(el) => {
                    if (el) heads.current.set(p.id, el);
                    else heads.current.delete(p.id);
                  }}
                  className="flex flex-wrap items-baseline gap-3 text-[clamp(24px,2.4vw,32px)] font-semibold leading-[1.1] tracking-[-0.025em]"
                >
                  {p.name}
                  <span className={`font-mono text-xs font-medium ${p.status === "live" ? "text-[var(--line-api)]" : "text-muted-foreground"}`}>
                    {p.status}
                  </span>
                </h2>
                <p className="mt-2 max-w-[60ch] text-muted-foreground">{p.description}</p>
                <p className="mt-3 font-mono text-[13px] text-muted-foreground">{p.skills.join(" · ")}</p>
                <div className="mt-4 flex gap-5 text-[15px] font-medium">
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="border-b-2 border-border transition-colors hover:border-foreground">
                      Visit site
                    </a>
                  )}
                  {p.githubUrl && (
                    <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="border-b-2 border-border transition-colors hover:border-foreground">
                      Source
                    </a>
                  )}
                </div>
              </div>
              {p.image && (
                <div className="group relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-border md:row-span-2 md:mt-0 md:w-[clamp(180px,22vw,300px)]">
                  <Image
                    src={p.image}
                    alt={`${p.name} homepage`}
                    fill
                    sizes="(min-width: 768px) 300px, 100vw"
                    className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-105"
                  />
                </div>
              )}
            </div>
          </article>
        ))}

        {count === 0 && (
          <p className="py-14 pl-[var(--lanes)] text-muted-foreground">No stops match. Try another line or a different word.</p>
        )}
      </div>
    </>
  );
}

function Chip({ pressed, onClick, line, children }: { pressed: boolean; onClick: () => void; line?: LineId; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--line-ts)] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
    >
      {line && <i className="h-2 w-5 rounded" style={{ background: `var(--line-${line})` }} />}
      {children}
    </button>
  );
}
