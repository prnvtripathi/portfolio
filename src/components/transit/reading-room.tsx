"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Post } from "@/lib/blog";
import { Flap } from "./flap";

const fmt = (d: string) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

/** Every post on a departures board: date as the time, title as the destination. */
export function ReadingRoom({ posts }: { posts: Post[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [start, setStart] = useState(false);
  const board = useRef<HTMLDivElement>(null);

  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))], [posts]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) => (!tag || p.tags.includes(tag)) && (!q || [p.title, p.description, ...p.tags].some((v) => v.toLowerCase().includes(q))),
    );
  }, [posts, tag, query]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = board.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setStart(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {[null, ...tags].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className="inline-flex h-10 items-center rounded-full border border-border px-4 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--line-ts)] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {t ?? "Everything"}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts"
          aria-label="Search posts"
          className="h-10 w-full rounded-full border border-border bg-transparent px-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--line-ts)] sm:w-[280px]"
        />
      </div>

      <div ref={board} className="rounded-2xl bg-[#141412] px-[clamp(14px,2vw,24px)] py-2 font-mono text-[#f2eedf] dark:bg-black">
        <div className="hidden grid-cols-[130px_1fr_90px_110px] gap-4 border-b border-[#2a2a27] py-3 text-xs text-[#8a877d] sm:grid" aria-hidden="true">
          <span>Departed</span>
          <span>Destination</span>
          <span>Ride</span>
          <span>From</span>
        </div>
        <ul>
          {shown.map((p, i) => (
            <li key={p.href} className="border-b border-[#22221f] last:border-b-0">
              <Link
                href={p.href}
                {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group relative grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 py-[18px] text-[15px] outline-none sm:grid-cols-[130px_1fr_90px_110px] sm:items-center sm:gap-4"
              >
                <span className="text-[#e8b23a]">
                  <span className="sr-only">{fmt(p.date)}</span>
                  <Flap text={fmt(p.date)} start={start} delay={i * 120} />
                </span>
                <span className="col-span-2 row-start-2 font-sans text-[clamp(17px,1.6vw,21px)] font-medium tracking-[-0.01em] sm:col-span-1 sm:row-start-auto">
                  {p.title}
                </span>
                <span className="text-right text-[#a9a597] sm:text-left">{p.minutes ? `${p.minutes} min` : ""}</span>
                <span className="hidden text-[#a9a597] sm:block">{p.external ? "Hashnode" : "This site"}</span>
                <span className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-[#6f86ff] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <p className="py-6 text-xs text-[#8a877d]">Nothing leaves from here. Try another topic.</p>}
      </div>
    </>
  );
}
