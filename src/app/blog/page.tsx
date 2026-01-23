import { getAllPosts } from "@/lib/api";
import { Container, Button } from "@/components/ui/design-system";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Journal",
    description: "Ancient wisdom, ritual guides, and sustainability stories."
};

export const revalidate = 43200; // 12 hours

export default async function BlogIndex() {
  const posts = await getAllPosts();
  if (posts.length === 0) {
    return (
      <section className="py-16">
        <Container>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-text-main">Journal</h1>
          <p className="mt-4 text-text-muted">No posts yet. Check back soon.</p>
        </Container>
      </section>
    );
  }

  const featured = posts[0];

  return (
    <div>
        {/* Featured Hero */}
        <section className="relative w-full bg-white border-b border-[#eaf3e8]">
            <Container className="py-16">
                <div className="grid gap-12 lg:grid-cols-2 items-center">
                    <div className="flex flex-col items-start gap-6">
                         <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">Featured Article</span>
                         <h1 className="text-4xl sm:text-5xl font-serif font-bold text-text-main leading-tight">{featured.title}</h1>
                         <p className="text-lg text-gray-500">{featured.excerpt}</p>
                         <Button>Read Featured Article</Button>
                    </div>
                    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-xl">
                        {featured.coverImage ? (
                            <Image src={featured.coverImage} alt={featured.title} fill className="object-cover" />
                        ) : (
                            <div className="h-full w-full bg-[#f0f4ef]" />
                        )}
                    </div>
                </div>
            </Container>
        </section>

        {/* List */}
        <section className="py-16">
            <Container>
                <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post) => (
                        <Link href={`/blog/${post.slug}`} key={post.id} className="group flex flex-col gap-4">
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-gray-100">
                                <span className="absolute top-4 left-4 z-10 bg-white/90 px-2 py-1 text-xs font-bold uppercase tracking-wider rounded backdrop-blur">{post.category}</span>
                                {post.coverImage ? (
                                    <Image src={post.coverImage} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                    <div className="absolute inset-0 bg-[#f0f4ef]" />
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <div className="text-xs font-medium text-text-muted">{post.date} • {post.readTime}</div>
                                <h3 className="text-xl font-bold leading-snug text-text-main group-hover:text-primary transition-colors">{post.title}</h3>
                                <p className="line-clamp-2 text-sm text-gray-600">{post.excerpt}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </Container>
        </section>
    </div>
  );
}
