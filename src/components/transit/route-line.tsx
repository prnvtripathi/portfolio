"use client";

import { useEffect, useRef, useState } from "react";

type Geo = { d: string; h: number; stops: [number, number][]; stroke: number; r: number };

/**
 * One line that runs down the left edge of the page, through a stop beside
 * every element marked `data-stop` in the parent. It fills in, and a train
 * rides it, as the page scrolls.
 */
export function RouteLine() {
  const svgRef = useRef<SVGSVGElement>(null);
  const runRef = useRef<SVGPathElement>(null);
  const trainRef = useRef<SVGCircleElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [reached, setReached] = useState(-1);

  // Lay the route out from the stop markers; redo it whenever the page reflows.
  useEffect(() => {
    const svg = svgRef.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;
    const layout = () => {
      const top = host.getBoundingClientRect().top;
      const marks = [...host.querySelectorAll<HTMLElement>("[data-stop]")].map(
        (m) => m.getBoundingClientRect().top - top + m.offsetHeight / 2,
      );
      if (!marks.length) return;
      const small = innerWidth < 768;
      const xs = small ? [14, 26] : [44, 76];
      const jog = small ? 40 : 80;
      const pts: [number, number][] = [[xs[0], Math.max(0, marks[0] - (small ? 120 : 220))]];
      const stops: [number, number][] = [];
      marks.forEach((y, i) => {
        const x = xs[i % 2];
        const [px] = pts[pts.length - 1];
        if (x !== px) {
          const dx = Math.abs(x - px);
          pts.push([px, y - jog - dx], [x, y - jog]);
        }
        pts.push([x, y]);
        stops.push([x, y]);
      });
      setGeo({
        d: pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(""),
        h: host.scrollHeight,
        stops,
        stroke: small ? 5 : 8,
        r: small ? 7 : 11,
      });
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(host);
    addEventListener("resize", layout);
    return () => {
      ro.disconnect();
      removeEventListener("resize", layout);
    };
  }, []);

  // Follow the scroll with a little easing.
  useEffect(() => {
    const run = runRef.current;
    const svg = svgRef.current;
    if (!geo || !run || !svg) return;
    const total = run.getTotalLength();
    // Length along the path for a range of heights (the route only goes down).
    const N = 400;
    const table = Array.from({ length: N + 1 }, (_, i) => {
      const l = (i / N) * total;
      return { l, y: run.getPointAtLength(l).y };
    });
    const lengthAt = (y: number) => {
      let lo = 0;
      let hi = N;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (table[m].y < y) lo = m + 1;
        else hi = m;
      }
      return table[lo].l;
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    run.style.strokeDasharray = `${total}`;
    let now = 0;
    let raf = 0;
    const paint = () => {
      const svgTop = svg.getBoundingClientRect().top;
      const target = lengthAt(innerHeight * 0.62 - svgTop);
      now += (target - now) * (reduce ? 1 : 0.14);
      if (Math.abs(target - now) < 0.5) now = target;
      run.style.strokeDashoffset = `${total - now}`;
      const p = run.getPointAtLength(now);
      trainRef.current?.setAttribute("cx", String(p.x));
      trainRef.current?.setAttribute("cy", String(p.y));
      setReached(geo.stops.filter(([, y]) => y <= p.y + 1).length - 1);
      raf = now === target ? 0 : requestAnimationFrame(paint);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    kick();
    addEventListener("scroll", kick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
    };
  }, [geo]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-0 w-[100px] overflow-visible"
      style={{ height: geo?.h ?? 0 }}
    >
      {geo && (
        <>
          <path d={geo.d} fill="none" className="stroke-border" strokeWidth={geo.stroke} strokeLinecap="round" strokeLinejoin="round" />
          <path ref={runRef} d={geo.d} fill="none" style={{ stroke: "var(--line-ts)" }} strokeWidth={geo.stroke} strokeLinecap="round" strokeLinejoin="round" />
          {geo.stops.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={geo.r}
              strokeWidth={geo.stroke > 5 ? 3 : 2.5}
              className="fill-background transition-[stroke] duration-300"
              style={{ stroke: i <= reached ? "var(--line-ts)" : "var(--border)" }}
            />
          ))}
          <circle ref={trainRef} r={geo.r * 0.6} className="fill-foreground" cx={-20} cy={-20} />
        </>
      )}
    </svg>
  );
}
