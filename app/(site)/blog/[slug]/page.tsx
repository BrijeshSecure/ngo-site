import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadSite } from "@/lib/site-context";
import { SiteShell } from "@/components/site/SiteShell";
import { mediaUrl } from "@/components/sections";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const site = await loadSite(sp);
  const post = site?.blogs?.find((b: any) => b.slug === slug);
  return { title: post?.title || "Blog", description: post?.seo?.description };
}

export default async function BlogPostPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const site = await loadSite(sp);
  if (!site) notFound();
  const post = site.blogs?.find((b: any) => b.slug === slug);
  if (!post) notFound();

  return (
    <SiteShell site={site}>
      <article className="max-w-3xl mx-auto py-14 px-5">
        <h1 className="text-4xl font-bold mb-3">{post.title}</h1>
        {post.published_at && (
          <p className="text-sm opacity-60 mb-8">{new Date(post.published_at).toLocaleDateString()}</p>
        )}
        {post.cover_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(post.cover_image)} alt="" className="rounded-2xl w-full mb-8 object-cover max-h-96" />
        )}
        <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: post.body || "" }} />
      </article>
    </SiteShell>
  );
}
