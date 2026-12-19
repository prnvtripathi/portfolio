import { fetchHashnodePosts } from "@/lib/hashnode-posts";
import { getAllPosts } from "@/lib/posts";

export type Post = {
  title: string;
  description: string;
  href: string;
  date: string;
  cover?: string;
  tags: string[];
  minutes?: number;
  external: boolean;
};

/** Words per minute used for local read times. */
const WPM = 200;

export const readMinutes = (markdown: string) => Math.max(1, Math.round(markdown.split(/\s+/).length / WPM));

/** Local markdown posts and Hashnode posts together, newest first. */
export async function getAllBlogPosts(): Promise<Post[]> {
  const local: Post[] = [];
  try {
    for (const p of getAllPosts()) {
      if (!p.meta?.title) continue;
      local.push({
        title: p.meta.title,
        description: p.meta.description ?? "",
        href: `/blogs/${p.slug}`,
        date: p.meta.date ?? "",
        cover: p.meta.coverImage,
        tags: p.meta.tags ?? [],
        minutes: readMinutes(p.content),
        external: false,
      });
    }
  } catch (error) {
    console.error("Error reading local posts:", error);
  }

  let remote: Post[] = [];
  try {
    remote = (await fetchHashnodePosts())
      .filter((p) => p?.title && p.url)
      .map((p) => ({
        title: p.title,
        description: p.brief ?? "",
        href: p.url,
        date: p.publishedAt,
        cover: p.coverImage?.url,
        tags: p.tags ?? [],
        minutes: p.readTimeInMinutes,
        external: true,
      }));
  } catch (error) {
    console.error("Error fetching Hashnode posts:", error);
  }

  return [...local, ...remote].sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export const formatDate = (d: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) =>
  d ? new Date(d).toLocaleDateString("en-GB", opts) : "";
