import Link from "next/link";
import { ContactSection } from "@/components/contact-section";
import { CareerLine } from "@/components/transit/career-line";
import { DeparturesBoard } from "@/components/transit/departures-board";
import { FeaturedWork } from "@/components/transit/featured-work";
import { Reveal } from "@/components/transit/reveal";
import { RouteLine } from "@/components/transit/route-line";
import { TransitMap } from "@/components/transit/transit-map";
import { formatDate, getAllBlogPosts } from "@/lib/blog";

const formatMonth = (d: string) => formatDate(d, { month: "short", year: "numeric" });

function Stop({ children }: { children: string }) {
  return (
    <p data-stop className="mb-3 font-mono text-[13px] text-muted-foreground">
      {children}
    </p>
  );
}

const h2 = "max-w-[16ch] text-[clamp(34px,4.2vw,64px)] font-semibold leading-[1.02] tracking-[-0.035em]";
const section = "relative z-[1] py-[clamp(80px,13vh,150px)] pl-12 pr-5 sm:pl-14 md:pl-[112px] md:pr-8";

export default async function Home() {
  const posts = (await getAllBlogPosts()).slice(0, 4);

  return (
    <div className="overflow-x-clip">
      <header className="mx-auto max-w-[1340px] px-5 pb-8 pt-8 md:px-8 md:pt-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal>
            <h1 className="text-[clamp(54px,12vw,150px)] font-semibold leading-[0.88] tracking-[-0.045em]">
              Pranav
              <br />
              Tripathi
            </h1>
          </Reveal>
          <Reveal delay={0.15} className="max-w-[420px]">
            <p className="text-lg leading-snug md:text-[19px]">
              Full stack engineer. This is my work as a transit map: each line is a stack, each station something I built.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="#contact"
                className="inline-flex h-12 items-center rounded-full bg-foreground px-6 font-medium text-background transition-transform hover:-translate-y-0.5"
              >
                Get in touch
              </Link>
              <Link
                href="#work"
                className="inline-flex h-12 items-center rounded-full border-2 border-foreground px-6 font-medium transition-transform hover:-translate-y-0.5"
              >
                See the work
              </Link>
            </div>
          </Reveal>
        </div>
        <div className="mt-6 md:mt-4">
          <TransitMap />
        </div>
      </header>

      <div className="relative mx-auto max-w-[1340px]">
        <RouteLine />

        <section id="work" className={section}>
          <Stop>Next stop: the work</Stop>
          <Reveal>
            <h2 className={h2}>Where the lines lead.</h2>
          </Reveal>
          <FeaturedWork />
        </section>

        <section className={section}>
          <Stop>All departures</Stop>
          <Reveal>
            <h2 className={h2}>Everything else I&apos;ve built.</h2>
          </Reveal>
          <DeparturesBoard />
          <Link href="/projects" className="mt-6 inline-block font-medium underline underline-offset-4">
            See every project in detail
          </Link>
        </section>

        <section id="experience" className={section}>
          <Stop>The career line</Stop>
          <Reveal>
            <h2 className={h2}>Four stops so far.</h2>
            <p className="mt-4 max-w-lg text-muted-foreground">
              From Campaigning Source in 2023 to TractUs Labs today. Pick a station to read about it.
            </p>
          </Reveal>
          <CareerLine />
        </section>

        <section id="writing" className={section}>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <Stop>Reading room</Stop>
              <Reveal>
                <h2 className={h2}>Writing.</h2>
              </Reveal>
              <ul className="mt-6 border-t border-border">
                {posts.map((p) => (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex items-baseline justify-between gap-4 border-b border-border py-4 text-lg leading-snug transition-colors hover:text-[var(--line-ts)] md:text-xl"
                    >
                      <span>{p.title}</span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{formatMonth(p.date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/blogs" className="mt-5 inline-block font-medium underline underline-offset-4">
                All posts
              </Link>
            </div>
            <Reveal className="lg:pt-10">
              <p className="text-xl leading-snug md:text-2xl">
                I like work you can watch moving: race telemetry, queues draining, agents doing their jobs.
              </p>
              <p className="mt-4 text-muted-foreground md:text-lg">
                I work across Next.js, Go, Python and the infrastructure under them. Off the line: guitar, F1, football and cricket.
              </p>
            </Reveal>
          </div>
        </section>

        <ContactSection />
      </div>
    </div>
  );
}
