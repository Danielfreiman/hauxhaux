import { getGuide, getAllPosts } from "@/lib/api";
import { Container, Button } from "@/components/ui/design-system";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export const revalidate = 86400; // 24 hours

export async function generateStaticParams() {
  // Only mocking one guide for now
  return [{ slug: 'what-is-rape' }];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    const guide = await getGuide(params.slug);
    if(!guide) return {};
    return { title: guide.title, description: guide.description };
}

export default async function GuidePage({ params }: { params: { slug: string } }) {
  const guide = await getGuide(params.slug);
  
  if (!guide) {
    notFound();
  }

  return (
    <>
        {/* Hero */}
        <div className="relative w-full h-[480px] flex items-end">
            <Image src={guide.coverImage} alt={guide.title} fill className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101b0e] via-[#101b0e]/50 to-transparent" />
            <Container className="relative z-10 pb-12">
                 <span className="inline-block px-3 py-1 bg-primary/20 backdrop-blur-sm border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider rounded-full mb-4">Educational Guide</span>
                 <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-4 leading-tight">{guide.title}</h1>
                 <p className="text-gray-200 text-lg md:text-xl max-w-xl font-light">{guide.description}</p>
            </Container>
        </div>

        <div className="py-12 bg-[#f9fbf8]">
            <Container>
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Sidebar TOC */}
                    <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-28 h-fit">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-4 border-b pb-2">Contents</h3>
                        <nav className="flex flex-col gap-2">
                            {guide.sections.map(s => (
                                <a key={s.id} href={`#${s.id}`} className="text-sm hover:text-primary transition-colors border-l-2 border-transparent hover:border-primary pl-3 py-1">{s.title}</a>
                            ))}
                        </nav>
                        
                        <div className="mt-8 p-4 bg-white rounded-xl border border-primary/20 shadow-sm">
                            <h4 className="font-serif font-bold text-lg mb-1">Tsunu Blend</h4>
                            <p className="text-xs text-text-muted mb-4">Known for grounding.</p>
                            <Button className="w-full text-sm py-2">View Product</Button>
                        </div>
                    </aside>

                    {/* Content */}
                    <article className="flex-1 max-w-3xl">
                        {guide.sections.map((section) => (
                            <div key={section.id} id={section.id} className="mb-12 scroll-mt-28">
                                <h2 className="text-3xl font-serif font-bold text-text-main mb-6">{section.title}</h2>
                                <div className="prose prose-lg text-gray-600 font-light leading-loose">
                                    <p>{section.content}</p>
                                    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
                                </div>
                            </div>
                        ))}
                    </article>
                </div>
            </Container>
        </div>
    </>
  );
}