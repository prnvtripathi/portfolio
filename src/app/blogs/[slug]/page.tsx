import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import rehypePrism from "rehype-prism-plus";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkRehype from "remark-rehype";
import CodeCopyButton from "@/components/copy-code-button";
import { RideRail, type RideStop } from "@/components/transit/ride-rail";
import { formatDate, getAllBlogPosts, readMinutes } from "@/lib/blog";
import { getAllPostSlugs, getPostBySlug } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };

type HastNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] };

const textOf = (n: HastNode): string => (n.type === "text" ? n.value ?? "" : (n.children ?? []).map(textOf).join(""));

/** Gives every h2 an id and records it as a stop. */
function rehypeStops(stops: RideStop[]) {
  return () => (tree: HastNode) => {
    const walk = (n: HastNode) => {
      if (n.type === "element" && n.tagName === "h2") {
        const id = `stop-${stops.length + 1}`;
        n.properties = { ...n.properties, id };
        stops.push({ id, title: textOf(n) });
      }
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}

function load(slug: string) {
  if (!getAllPostSlugs().includes(slug)) return null;
  return getPostBySlug(slug);
}

export async function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = load((await params).slug);
  if (!post) return {};
  return { title: `${post.meta.title} | Pranav Tripathi`, description: post.meta.description };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = load(slug);
  if (!post) notFound();

  const stops: RideStop[] = [];
  const html = String(
    await remark().use(remarkRehype).use(rehypeStops(stops)).use(rehypePrism).use(rehypeStringify).process(post.content),
  );

  const all = await getAllBlogPosts();
  const at = all.findIndex((p) => p.href === `/blogs/${slug}`);
  const next = all[at + 1] ?? all.find((p) => p.href !== `/blogs/${slug}`);

  return (
    <main className="mx-auto max-w-[1340px] px-5 pb-32 md:px-8">
      <CodeCopyButton />
      <Link href="/blogs" className="mt-10 inline-block font-mono text-[13px] text-muted-foreground hover:text-foreground">
        All writing
      </Link>
      <h1 className="mt-7 max-w-[16ch] text-[clamp(40px,6.6vw,96px)] font-semibold leading-[0.95] tracking-[-0.045em]">{post.meta.title}</h1>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[13px] text-muted-foreground">
        <span>{formatDate(post.meta.date)}</span>
        <span>{readMinutes(post.content)} min read</span>
        {stops.length > 0 && <span>{stops.length} stops</span>}
      </div>
      {post.meta.coverImage && (
        <div className="relative mt-[clamp(32px,5vh,56px)] aspect-[16/9] overflow-hidden rounded-2xl border border-border md:aspect-[21/9]">
          <Image src={post.meta.coverImage} alt="" fill priority sizes="(min-width: 1340px) 1276px, 100vw" className="object-cover" />
        </div>
      )}

      <div className="mt-[clamp(32px,6vh,88px)] grid grid-cols-[minmax(0,1fr)] gap-x-[clamp(32px,5vw,88px)] lg:grid-cols-[260px_minmax(0,68ch)]">
        <RideRail stops={stops} />
        <div className="pt-8 lg:pt-0">
          <article
            className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-semibold prose-headings:tracking-[-0.025em] prose-h2:mt-[2.2em] prose-h2:scroll-mt-32 prose-h2:text-[clamp(26px,2.4vw,34px)] prose-h2:leading-[1.1] first:prose-h2:mt-0 prose-a:decoration-[var(--line-ts)] prose-a:decoration-2 prose-a:underline-offset-4 prose-img:rounded-xl"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {next && (
            <div className="mt-[72px] border-t border-border pt-7">
              <span className="font-mono text-[13px] text-muted-foreground">End of the line. Next departure</span>
              <Link
                href={next.href}
                {...(next.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-2 block text-[clamp(28px,3vw,40px)] font-semibold leading-none tracking-[-0.03em] decoration-[3px] underline-offset-[6px] hover:underline"
              >
                {next.title}
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
