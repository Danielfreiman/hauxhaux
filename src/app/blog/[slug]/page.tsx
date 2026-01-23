import { getAllPosts, getPost } from "@/lib/api";
import { Container } from "@/components/ui/design-system";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export const revalidate = 43200; // 12 hours

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <>
      <section className="relative w-full bg-white border-b border-[#eaf3e8]">
        <Container className="py-16">
          <div className="grid gap-10 lg:grid-cols-2 items-start">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold uppercase tracking-widest text-primary">{post.category}</span>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-text-main leading-tight">{post.title}</h1>
              <div className="text-sm text-text-muted">{post.date} • {post.readTime}</div>
              <p className="text-lg text-gray-600">{post.excerpt}</p>
              <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-text-muted">
                <span>By {post.author.name}</span>
              </div>
              <div>
                <Link
                  href="/blog"
                  className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-bold text-text-main transition-all hover:border-primary hover:text-primary"
                >
                  Back to Journal
                </Link>
              </div>
            </div>
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-xl">
              {post.coverImage ? (
                <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
              ) : (
                <div className="absolute inset-0 bg-[#f0f4ef]" />
              )}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <article className="max-w-3xl text-gray-600 leading-relaxed space-y-6">
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          </article>
        </Container>
      </section>
    </>
  );
}
