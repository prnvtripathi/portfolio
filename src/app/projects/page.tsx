import type { Metadata } from "next";
import { LineDiagram, type DiagramProject } from "@/components/transit/line-diagram";
import { Reveal } from "@/components/transit/reveal";
import { projects } from "@/data/projects";
import { linesFor, projectStatus } from "@/data/transit";

export const metadata: Metadata = { title: "Projects | Pranav Tripathi" };

export default function ProjectsPage() {
  const data: DiagramProject[] = projects.map((p) => ({
    id: p.id,
    name: p.name ?? p.title ?? "Untitled project",
    description: p.description ?? "",
    skills: p.skills ?? [],
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    image: p.image,
    status: projectStatus(p),
    lines: linesFor(p),
  }));

  return (
    <main className="mx-auto max-w-[1340px] px-5 pb-32 md:px-8">
      <header className="pb-10 pt-[clamp(64px,12vh,128px)] md:pb-14">
        <Reveal>
          <h1 className="text-[clamp(48px,9vw,128px)] font-semibold leading-[0.9] tracking-[-0.05em]">
            The whole
            <br />
            network.
          </h1>
          <p className="mt-5 max-w-[520px] text-lg text-muted-foreground">
            Everything I&apos;ve built, drawn as a line diagram. Each stripe is a stack; a stop sits on every line the project rides.
          </p>
        </Reveal>
      </header>
      <LineDiagram projects={data} />
    </main>
  );
}
