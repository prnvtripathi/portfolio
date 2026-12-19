"use client";

import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** Text that settles letter by letter, like a split-flap display. */
export function Flap({ text, start, delay }: { text: string; start: boolean; delay: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!start) return;
    const chars = [...text];
    const max = chars.map((_, i) => 5 + ((i * 7) % 8));
    let tick = 0;
    let timer = 0;
    const startAt = window.setTimeout(() => {
      timer = window.setInterval(() => {
        tick++;
        setShown(chars.map((c, i) => (c === " " || tick >= max[i] ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
        if (tick >= Math.max(...max)) window.clearInterval(timer);
      }, 50);
    }, delay);
    return () => {
      window.clearTimeout(startAt);
      window.clearInterval(timer);
    };
  }, [start, text, delay]);
  return (
    <span aria-hidden="true" className="whitespace-pre">
      {shown}
    </span>
  );
}
