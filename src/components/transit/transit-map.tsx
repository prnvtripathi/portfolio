"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/data/projects";
import { lines, stations, type LineId } from "@/data/transit";
import { cn } from "@/lib/utils";

type Pt = [number, number];

const COLS = 12;
const ROWS = 7;

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

export function TransitMap() {
  const boxRef = useRef<HTMLDivElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const trainRefs = useRef<(SVGCircleElement | null)[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [focusLine, setFocusLine] = useState<LineId | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Upright on narrow screens: swap the grid's axes.
  const portrait = size.w > 0 && size.w < 640;
  const compact = size.w < 900;

  const geo = useMemo(() => {
    const { w, h } = size;
    const cols = portrait ? ROWS : COLS;
    const rows = portrait ? COLS : ROWS;
    const padX = portrait ? 18 : 28;
    const padY = portrait ? 26 : 34;
    const sx = (w - padX * 2) / cols;
    const sy = (h - padY * 2) / rows;
    const xy = (p: Pt): Pt => {
      const [gx, gy] = portrait ? [p[1], p[0]] : p;
      return [padX + gx * sx, padY + gy * sy];
    };
    const at = (p: string | Pt): Pt => (typeof p === "string" ? xy(stations.find((s) => s.key === p)!.at) : xy(p));
    return {
      lines: lines.map((l) => ({ ...l, d: l.points.map((p, i) => `${i ? "L" : "M"}${at(p).join(",")}`).join("") })),
      stations: stations.map((s) => {
        const [x, y] = xy(s.at);
        const interchange = lines.filter((l) => l.points.includes(s.key)).length > 1;
        // Labels sit right of the station unless that would run off the edge.
        const right = portrait ? x < w * 0.55 : x < w - 210;
        return { ...s, x, y, interchange, right };
      }),
    };
  }, [size, portrait]);

  // Trains: one per line, shuttling end to end. Paused off screen.
  useEffect(() => {
    if (reduce || !size.w) return;
    let raf = 0;
    let visible = true;
    const state = lines.map((_, i) => ({ u: (i * 0.29) % 1, dir: 1, speed: 0.0011 + i * 0.00025 }));
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) raf = requestAnimationFrame(tick);
    });
    function tick() {
      state.forEach((s, i) => {
        const path = pathRefs.current[i];
        const train = trainRefs.current[i];
        if (!path || !train) return;
        s.u += s.speed * s.dir;
        if (s.u > 1 || s.u < 0) {
          s.dir *= -1;
          s.u = Math.min(1, Math.max(0, s.u));
        }
        const p = path.getPointAtLength(s.u * path.getTotalLength());
        train.setAttribute("cx", String(p.x));
        train.setAttribute("cy", String(p.y));
      });
      if (visible) raf = requestAnimationFrame(tick);
    }
    if (boxRef.current) io.observe(boxRef.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [reduce, size.w, size.h, portrait]);

  const active = hovered ?? selected;
  const station = stations.find((s) => s.key === active);
  const project = station ? projects.find((p) => p.name === station.project) : undefined;
  const stroke = compact ? 7 : 9;

  return (
    <div className="relative">
      <div
        ref={boxRef}
        className={cn(
          "relative w-full",
          portrait ? "aspect-[7/11.5] max-h-[760px]" : "h-[clamp(340px,50vh,560px)]",
        )}
      >
        {size.w > 0 && (
          <svg
            className={cn("transit-map absolute inset-0 h-full w-full overflow-visible", focusLine && "has-focus")}
            role="img"
            aria-label="Transit map of Pranav's projects. Lines for TypeScript, Go, Python and APIs connect stations named after projects."
          >
            {geo.lines.map((l, i) => (
              <path
                key={l.id + portrait}
                ref={(el) => {
                  pathRefs.current[i] = el;
                }}
                d={l.d}
                pathLength={1}
                className={cn("transit-line", focusLine === l.id && "is-on")}
                style={{ stroke: `var(--line-${l.id})`, strokeWidth: stroke, animationDelay: `${150 + i * 220}ms` }}
              />
            ))}
            {!reduce &&
              geo.lines.map((l, i) => (
                <circle
                  key={"t" + l.id}
                  ref={(el) => {
                    trainRefs.current[i] = el;
                  }}
                  r={compact ? 5 : 6}
                  className="fill-foreground"
                  cx={-20}
                  cy={-20}
                />
              ))}
            {geo.stations.map((s, i) => (
              <g
                key={s.key}
                role="button"
                tabIndex={0}
                aria-label={`${s.project}: show details`}
                aria-pressed={selected === s.key}
                className="transit-station cursor-pointer outline-none"
                style={{ animationDelay: `${1100 + i * 70}ms`, transformOrigin: `${s.x}px ${s.y}px` }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(s.key)}
                onPointerLeave={() => setHovered(null)}
                onClick={() => setSelected((k) => (k === s.key ? null : s.key))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected((k) => (k === s.key ? null : s.key));
                  }
                }}
              >
                {/* Large invisible hit area for touch */}
                <circle cx={s.x} cy={s.y} r={22} fill="transparent" />
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={(s.interchange ? 11 : 8) * (compact ? 0.85 : 1)}
                  className={cn(
                    "fill-background stroke-foreground transition-[stroke-width]",
                    active === s.key ? "[stroke-width:5]" : "[stroke-width:3]",
                  )}
                />
                <text
                  x={s.right ? s.x + 16 : s.x - 16}
                  y={s.y - (portrait ? 0 : 14)}
                  dy={portrait ? "0.35em" : 0}
                  textAnchor={s.right ? "start" : "end"}
                  className={cn(
                    "pointer-events-none fill-foreground font-sans font-semibold",
                    portrait ? "text-[12.5px]" : "text-[15px]",
                  )}
                >
                  {s.project}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-4 lg:mt-0 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Highlight a line">
          {lines.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={focusLine === l.id}
              onClick={() => setFocusLine((f) => (f === l.id ? null : l.id))}
              onPointerEnter={(e) => e.pointerType === "mouse" && setFocusLine(l.id)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setFocusLine(null)}
              className="flex h-10 items-center gap-2 rounded-full border border-border bg-background pl-2.5 pr-4 text-[15px] transition-colors hover:border-foreground/40 aria-pressed:border-foreground"
            >
              <span className="h-2 w-6 rounded-full" style={{ background: `var(--line-${l.id})` }} />
              {l.name}
            </button>
          ))}
        </div>

        <div
          aria-live="polite"
          className={cn(
            "overflow-hidden rounded-xl border border-border bg-secondary transition-all duration-300 lg:w-[340px]",
            project ? "opacity-100" : "opacity-100 lg:pointer-events-none lg:translate-y-2 lg:opacity-0",
          )}
        >
          {project ? (
            <div className="flex gap-0 sm:flex-col">
              {project.image && (
                <div className="relative aspect-[16/10] w-[38%] shrink-0 sm:w-full">
                  <Image src={project.image} alt="" fill sizes="(min-width: 1024px) 340px, 40vw" className="object-cover object-top" />
                </div>
              )}
              <div className="p-3.5 sm:p-4">
                <p className="font-semibold">{project.name}</p>
                <p className="mt-1 text-sm leading-snug text-muted-foreground">{project.description}</p>
                {(project.liveUrl || project.githubUrl) && (
                  <a
                    href={project.liveUrl ?? project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-medium underline underline-offset-4"
                  >
                    {project.liveUrl ? "Visit site" : "View source"}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="p-4 text-sm text-muted-foreground">Tap a station to see the project.</p>
          )}
        </div>
      </div>
    </div>
  );
}
