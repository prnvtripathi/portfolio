"use client";

import { useEffect, useState } from "react";

export type RideStop = { id: string; title: string };

/** Section headings as stops on a rail that fills as you read. */
export function RideRail({ stops }: { stops: RideStop[] }) {
  const [here, setHere] = useState(0);
  const [fill, setFill] = useState<number[]>(() => stops.map(() => 0));
  const [overall, setOverall] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const heads = stops.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (!heads.length) return;
    let raf = 0;
    const update = () => {
      const line = innerHeight * 0.35;
      const tops = heads.map((h) => h.getBoundingClientRect().top);
      let idx = -1;
      tops.forEach((t, i) => {
        if (t <= line) idx = i;
      });
      setHere(Math.max(0, idx));
      setFill(tops.map((t, i) => (i < tops.length - 1 ? Math.min(1, Math.max(0, (line - t) / (tops[i + 1] - t))) : 0)));
      const span = tops[tops.length - 1] - tops[0];
      setOverall(span > 0 ? Math.min(1, Math.max(0, (line - tops[0]) / span)) : 0);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [stops]);

  if (!stops.length) return null;

  return (
    <>
      {/* Phones and tablets: a strip under the nav. */}
      <div className="sticky top-14 z-30 -mx-5 border-b border-border bg-background/90 backdrop-blur-md md:-mx-8 lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="ride-stops"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-3 px-5 pb-2.5 pt-3 text-left md:px-8"
        >
          <span className="leading-snug">
            <span className="font-mono text-[13px] text-muted-foreground">
              {here + 1}/{stops.length}
            </span>{" "}
            {stops[here].title}
          </span>
          <span className="shrink-0 font-mono text-[13px] text-muted-foreground">Stops</span>
        </button>
        <div className="relative mx-5 mb-2.5 h-1 rounded bg-border md:mx-8" aria-hidden="true">
          <i className="absolute inset-0 origin-left rounded bg-[var(--line-ts)]" style={{ transform: `scaleX(${overall})` }} />
          {stops.map((s, i) => (
            <b
              key={s.id}
              className={`absolute top-1/2 -ml-[4.5px] -mt-[4.5px] size-[9px] rounded-full border-2 bg-background ${i <= here ? "border-[var(--line-ts)]" : "border-border"}`}
              style={{ left: `${stops.length > 1 ? (i / (stops.length - 1)) * 100 : 0}%` }}
            />
          ))}
        </div>
        {open && (
          <ol id="ride-stops" className="px-5 pb-4 md:px-8" onClick={() => setOpen(false)}>
            {stops.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block border-t border-border py-2.5 text-muted-foreground hover:text-foreground">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Desktop: the rail beside the article. */}
      <nav aria-label="Stops in this post" className="sticky top-24 hidden self-start lg:block">
        <span className="mb-4 block font-mono text-[13px] text-muted-foreground">Stops</span>
        <ol>
          {stops.map((s, i) => {
            const passed = i <= here;
            const last = i === stops.length - 1;
            return (
              <li key={s.id} className="relative pb-[22px] pl-[34px]">
                {!last && (
                  <>
                    <span className="absolute -bottom-[9px] left-1.5 top-[9px] w-[5px] bg-border" aria-hidden="true" />
                    <span
                      className="absolute -bottom-[9px] left-1.5 top-[9px] w-[5px] origin-top bg-[var(--line-ts)]"
                      style={{ transform: `scaleY(${fill[i] ?? 0})` }}
                      aria-hidden="true"
                    />
                  </>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-[3px] z-[1] size-[17px] rounded-full border-[3px] bg-background transition-[border-color,transform] duration-300 ${
                    i === here ? "scale-125 border-foreground" : passed ? "border-[var(--line-ts)]" : "border-border"
                  }`}
                />
                <a
                  href={`#${s.id}`}
                  aria-current={i === here ? "location" : undefined}
                  className={`block text-[15px] leading-[1.3] transition-colors hover:text-foreground ${i === here ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                >
                  {s.title}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
