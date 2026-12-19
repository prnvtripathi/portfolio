import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ReadingRoom } from "@/components/transit/reading-room";
import { Reveal } from "@/components/transit/reveal";
import { formatDate, getAllBlogPosts } from "@/lib/blog";
import { getPostBySlug } from "@/lib/posts";

export const metadata: Metadata = { title: "Writing | Pranav Tripathi" };

/** Number of section headings in a local post, shown as its stops. */
function stopsIn(href: string) {
  if (!href.startsWith("/blogs/")) return 0;
  try {
    return (getPostBySlug(href.slice("/blogs/".length)).content.match(/^## /gm) ?? []).length;
  } catch {
    return 0;
  }
}

export default async function BlogsPage() {
  const posts = await getAllBlogPosts();
  const [lead, ...rest] = posts;
  const stops = lead ? stopsIn(lead.href) : 0;

  return (
    <main className="mx-auto max-w-[1340px] px-5 pb-32 md:px-8">
      <header className="pb-10 pt-[clamp(64px,12vh,128px)] md:pb-14">
        <Reveal>
          <h1 className="text-[clamp(48px,9vw,128px)] font-semibold leading-[0.9] tracking-[-0.05em]">
            Reading
            <br />
            room.
          </h1>
          <p className="mt-5 max-w-[520px] text-lg text-muted-foreground">
            Notes on what I build and what I read. The newest one is up front; the rest leave from the board below.
          </p>
        </Reveal>
      </header>

      {lead ? (
        <>
          <Reveal>
            <Link
              href={lead.href}
              {...(lead.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group grid items-center gap-6 pb-[clamp(48px,8vh,80px)] md:grid-cols-[1.35fr_1fr] md:gap-[clamp(24px,4vw,56px)]"
            >
              <div className="relative aspect-video overflow-hidden rounded-[14px] border border-border bg-card">
                {lead.cover && (
                  <Image
                    src={lead.cover}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]"
                  />
                )}
              </div>
              <div>
                <span className="font-mono text-[13px] text-muted-foreground">Latest · {formatDate(lead.date)}</span>
                <h2 className="mt-3 text-[clamp(30px,3.6vw,52px)] font-semibold leading-none tracking-[-0.035em]">{lead.title}</h2>
                {lead.description && <p className="mt-4 max-w-[46ch] text-muted-foreground">{lead.description}</p>}
                {(lead.minutes || stops > 0) && (
                  <div className="mt-6 flex items-center gap-3 font-mono text-[13px] text-muted-foreground">
                    <svg viewBox="0 0 120 14" className="h-3.5 w-[120px] overflow-visible" aria-hidden="true">
                      <path d="M2 7H118" stroke="var(--line-ts)" strokeWidth={5} strokeLinecap="round" />
                      <circle cx={2} cy={7} r={5} className="fill-background stroke-foreground" strokeWidth={2.5} />
                      <circle cx={118} cy={7} r={5} className="fill-background stroke-foreground" strokeWidth={2.5} />
                    </svg>
                    {[lead.minutes && `${lead.minutes} min`, stops > 0 && `${stops} stops`].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>
            </Link>
          </Reveal>
          {rest.length > 0 && <ReadingRoom posts={rest} />}
        </>
      ) : (
        <p className="text-muted-foreground">No posts yet.</p>
      )}
    </main>
  );
}
