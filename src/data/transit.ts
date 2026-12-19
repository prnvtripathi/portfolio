import { projects } from "@/data/projects";
import type { Project } from "@/types/project.types";

export type LineId = "ts" | "go" | "py" | "api";

export interface TransitLine {
  id: LineId;
  name: string;
  /** Grid points on a 12 x 7 board. A string is a station key. */
  points: (string | [number, number])[];
}

export interface Station {
  key: string;
  project: string;
  at: [number, number];
}

/** Stations sit on a 12 x 7 grid (landscape). Phones transpose it to 7 x 12. */
export const stations: Station[] = [
  { key: "CN", project: "Circuit Nation", at: [1, 3] },
  { key: "RGC", project: "Ronaldo Goal Checker", at: [4, 1] },
  { key: "FRN", project: "FreeRangeNotify", at: [10, 1] },
  { key: "LB", project: "Go Load Balancer", at: [2, 6] },
  { key: "GT", project: "Go Tiny", at: [5, 5] },
  { key: "TRA", project: "Trafyx", at: [7, 3] },
  { key: "PIT", project: "Pitwall", at: [10, 6] },
  { key: "OBL", project: "Obligence", at: [11, 3] },
];

export const lines: TransitLine[] = [
  { id: "ts", name: "TypeScript", points: [[0, 3], "CN", [3, 1], "RGC", "FRN", [12, 1]] },
  { id: "go", name: "Go", points: [[1, 6], "LB", [3, 6], [4, 5], "GT", [6, 5], [7, 4], "TRA", [7, 0]] },
  { id: "py", name: "Python", points: [[6, 7], [7, 6], "PIT", [11, 5], "OBL", [12, 3]] },
  { id: "api", name: "APIs", points: [[1, 0], "CN", [2, 4], [6, 4], "TRA", "OBL"] },
];

const skillToLine: [RegExp, LineId][] = [
  [/^(go|golang)$/i, "go"],
  [/python|fastapi|langchain|gradio/i, "py"],
  [/typescript|javascript|next\.js|react|node/i, "ts"],
  [/api/i, "api"],
];

/** Lines a project rides: from the map first, then from its skills. */
export function linesFor(project: Project): LineId[] {
  const station = stations.find((s) => s.project === project.name);
  if (station) {
    return lines.filter((l) => l.points.includes(station.key)).map((l) => l.id);
  }
  const ids = new Set<LineId>();
  for (const skill of project.skills ?? []) {
    for (const [re, id] of skillToLine) if (re.test(skill)) { ids.add(id); break; }
  }
  return [...ids];
}

export const lineName = Object.fromEntries(lines.map((l) => [l.id, l.name])) as Record<LineId, string>;

export function projectStatus(project: Project): "live" | "archived" | "source" | "private" {
  if (project.archived) return "archived";
  if (project.liveUrl) return "live";
  if (project.githubUrl) return "source";
  return "private";
}

const byName = (name: string) => projects.find((p) => p.name === name)!;

/** The work section: one lead project, then three at a smaller distance. */
export const featured = {
  lead: byName("Circuit Nation"),
  rest: [byName("FreeRangeNotify"), byName("Ronaldo Goal Checker"), byName("Trafyx")],
};

const featuredNames = new Set([featured.lead, ...featured.rest].map((p) => p.name));
export const departures = projects.filter((p) => !featuredNames.has(p.name) && p.name !== "Client Work");

export const career = [
  {
    title: "Full Stack Intern",
    company: "Campaigning Source",
    website: "https://campaigningsource.com",
    when: "Aug 2023 – Jun 2024",
    what: "Built and maintained web apps for clients, working with designers and product managers.",
    stack: ["Next.js", "React", "Node.js", "Express", "MongoDB"],
  },
  {
    title: "Full Stack & DevOps Intern",
    company: "Soundverse AI",
    website: "https://soundverse.ai",
    when: "Jun 2024 – May 2025",
    what: "Ran the company's web app and set up its CI/CD and deployment pipelines.",
    stack: ["Next.js", "FastAPI", "Redis", "GKE", "Docker"],
  },
  {
    title: "Full Stack Developer",
    company: "Erzy Call",
    website: "https://erzycall.com",
    when: "Jun – Nov 2025",
    what: "Built one ETA system for truck logistics, plus the Telegram bots and services that handle automated support.",
    stack: ["TypeScript", "NestJS", "Telegram Bot API", "OpenAI", "Google Maps"],
  },
  {
    title: "Full Stack Engineer",
    company: "TractUs Labs",
    website: "https://www.tractuslabs.com",
    when: "Nov 2025 – now",
    what: "Building AI agents and trying new tools to make the product better and more reliable.",
    stack: ["Python", "Next.js", "AWS Lambda", "Docker"],
  },
];
