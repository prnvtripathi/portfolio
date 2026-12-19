"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { career } from "@/data/transit";
import { cn } from "@/lib/utils";

/**
 * The career as a line with four stations: horizontal from md up,
 * vertical on phones. Picking a station shows the role beneath.
 */
export function CareerLine() {
  const [active, setActive] = useState(career.length - 1);
  const job = career[active];

  return (
    <div className="mt-12 md:mt-16">
      <div className="relative">
        {/* track */}
        <div className="absolute bottom-3 left-[11px] top-3 w-[7px] rounded-full bg-border md:bottom-auto md:left-[6%] md:right-[6%] md:top-[9px] md:h-[7px] md:w-auto" />
        <motion.div
          className="absolute bottom-3 left-[11px] top-3 w-[7px] origin-top rounded-full md:hidden"
          style={{ background: "var(--line-go)" }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.4, ease: [0.3, 0.7, 0.2, 1] }}
        />
        <motion.div
          className="absolute left-[6%] right-[6%] top-[9px] hidden h-[7px] origin-left rounded-full md:block"
          style={{ background: "var(--line-go)" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.4, ease: [0.3, 0.7, 0.2, 1] }}
        />
        <ol className="relative flex flex-col gap-7 md:grid md:grid-cols-4 md:gap-4">
          {career.map((j, i) => (
            <li key={j.company} className="md:text-center">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={active === i}
                className="group flex w-full items-center gap-4 text-left md:flex-col md:gap-3 md:text-center"
              >
                <span
                  className={cn(
                    "h-[29px] w-[29px] shrink-0 rounded-full border-[5px] bg-background transition-transform duration-200 group-hover:scale-110",
                    active === i ? "scale-110" : "border-foreground",
                  )}
                  style={active === i ? { borderColor: "var(--line-go)" } : undefined}
                />
                <span>
                  <span className="block text-[17px] font-semibold leading-tight">{j.company}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{j.when}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <motion.div
        key={active}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-10 grid gap-3 border-t border-border pt-6 md:grid-cols-[1fr_1.4fr] md:gap-10"
      >
        <div>
          <h3 className="text-2xl font-semibold tracking-[-0.02em] md:text-[28px]">{job.title}</h3>
          <a
            href={job.website}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block font-mono text-[13px] text-muted-foreground underline-offset-4 hover:underline"
          >
            {job.company} · {job.when}
          </a>
        </div>
        <div>
          <p className="text-lg leading-relaxed">{job.what}</p>
          <p className="mt-3 font-mono text-[13px] text-muted-foreground">{job.stack.join(" · ")}</p>
        </div>
      </motion.div>
    </div>
  );
}
