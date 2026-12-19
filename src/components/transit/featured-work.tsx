import Image from "next/image";
import Link from "next/link";
import { featured, lineName, linesFor } from "@/data/transit";
import type { Project } from "@/types/project.types";
import { Reveal } from "./reveal";

function Frame({ project, sizes, priority }: { project: Project; sizes: string; priority?: boolean }) {
  return (
    <div className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-secondary">
      {project.image ? (
        <Image
          src={project.image}
          alt={`${project.name} home page`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center p-6 text-center font-mono text-sm text-muted-foreground">
          Screenshot coming soon
        </div>
      )}
    </div>
  );
}

function Lines({ project }: { project: Project }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
      {linesFor(project).map((id) => (
        <span key={id} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <span className="h-1.5 w-3.5 rounded-full" style={{ background: `var(--line-${id})` }} />
          {lineName[id]}
        </span>
      ))}
    </div>
  );
}

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function FeaturedWork() {
  const { lead, rest } = featured;
  return (
    <>
      <Reveal className="mt-10 grid items-center gap-6 md:mt-14 md:grid-cols-[1.5fr_1fr] md:gap-10">
        <Frame project={lead} sizes="(min-width: 768px) 60vw, 100vw" />
        <div>
          <h3 className="text-[clamp(30px,3.4vw,52px)] font-semibold leading-none tracking-[-0.03em]">{lead.name}</h3>
          <p className="mt-4 max-w-md text-muted-foreground">{lead.description}</p>
          <Lines project={lead} />
          {lead.liveUrl && (
            <Link
              href={lead.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-12 items-center rounded-full border-2 border-foreground px-5 font-medium transition-transform hover:-translate-y-0.5"
            >
              Visit {host(lead.liveUrl)}
            </Link>
          )}
        </div>
      </Reveal>

      <div className="mt-14 grid gap-10 sm:grid-cols-2 md:mt-24 lg:grid-cols-3 lg:gap-6">
        {rest.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.08}>
            <a href={p.liveUrl ?? p.githubUrl} target="_blank" rel="noopener noreferrer" className="group block">
              <Frame project={p} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              <h3 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] group-hover:underline group-hover:underline-offset-4">
                {p.name}
              </h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{p.description}</p>
              <Lines project={p} />
            </a>
          </Reveal>
        ))}
      </div>
    </>
  );
}
