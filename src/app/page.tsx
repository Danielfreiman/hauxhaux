import Image from "next/image";
import Link from "next/link";
import { Container, Button, SectionHeading, Badge } from "@/components/ui/design-system";
import { getHomeData } from "@/lib/api";
import { Star, ArrowRight } from "lucide-react";
import { Product } from "@/types";

export const revalidate = 21600; // 6 hours

export default async function Home() {
  const { featuredProducts, categories } = await getHomeData();

  return (
    <>
      {/* Hero Section */}
      <section className="relative w-full h-[600px] md:h-[700px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
            <Image 
                src="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=2074&auto=format&fit=crop" 
                alt="Amazon Rainforest"
                fill
                className="object-cover"
                priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#101b0e]/30 to-[#101b0e]/60" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 flex flex-col items-center text-center gap-6 max-w-4xl">
            <span className="text-primary font-medium tracking-widest uppercase text-sm animate-fade-in">Authentic & Sacred</span>
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-white leading-tight drop-shadow-sm">
                Sacred Medicines<br />of the Forest
            </h1>
            <p className="text-gray-100 text-lg md:text-xl font-light max-w-2xl leading-relaxed">
                Ethically sourced Rapé, Kuripe, and Sananga directly from the Yawanawá and Huni Kuin tribes.
            </p>
            <div className="flex flex-wrap gap-4 justify-center mt-4">
                <Button>Shop Collection</Button>
                <Button variant="ghost" className="text-white hover:bg-white/20 border border-white/30">Learn about Rapé</Button>
            </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <Container>
            <div className="flex items-end justify-between mb-10">
                <SectionHeading title="Shop by Category" subtitle="Explore our range of ceremonial tools." />
                <Link href="/category/all" className="hidden md:flex items-center text-primary font-semibold hover:underline gap-1">
                    View All <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {categories.map((cat) => (
                    <Link key={cat.id} href={`/category/${cat.slug}`} className="group relative overflow-hidden rounded-xl aspect-[3/4]">
                        {cat.image ? (
                            <Image 
                                src={cat.image} 
                                alt={cat.name} 
                                fill 
                                className="object-cover transition-transform duration-700 group-hover:scale-110" 
                            />
                        ) : (
                            <div className="absolute inset-0 bg-[#f0f4ef]" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                        <div className="absolute bottom-0 left-0 p-6 w-full">
                            <h3 className="text-white font-serif text-xl font-bold">{cat.name}</h3>
                            <span className="text-primary text-sm font-medium mt-1 inline-block opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">View Products</span>
                        </div>
                    </Link>
                ))}
            </div>
        </Container>
      </section>

      {/* Best Sellers */}
      <section className="bg-white py-20 border-y border-[#eaf3e8]">
        <Container>
            <SectionHeading title="Best Sellers" centered />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {featuredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </Container>
      </section>

      {/* Editorial: Ethical Sourcing */}
      <section className="py-24">
        <Container>
            <div className="flex flex-col md:flex-row items-center gap-12 md:gap-20">
                <div className="w-full md:w-1/2 relative">
                    <div className="aspect-[4/5] rounded-xl overflow-hidden relative">
                         <Image 
                            src="https://images.unsplash.com/photo-1621360841012-3f6284a1d4b6?auto=format&fit=crop&q=80&w=800" 
                            alt="Hands holding ingredients" 
                            fill
                            className="object-cover"
                         />
                    </div>
                </div>
                <div className="w-full md:w-1/2 flex flex-col gap-6">
                    <span className="text-primary font-bold tracking-widest uppercase text-xs">Our Commitment</span>
                    <h2 className="font-serif text-3xl md:text-5xl font-bold text-text-main leading-tight">
                        Ethically Sourced <br /> from the Source.
                    </h2>
                    <p className="text-gray-600 text-lg leading-relaxed">
                        We work directly with indigenous families in the Amazon basin. Every purchase supports the preservation of their culture, land, and traditions.
                    </p>
                    <div className="flex gap-4 pt-4">
                        {['Authentic', 'Trade', 'Middlemen'].map((item, i) => (
                            <div key={item} className="flex flex-col gap-1 border-l-2 border-primary pl-4">
                                <span className="font-bold text-lg">{['100%', 'Fair', 'Zero'][i]}</span>
                                <span className="text-sm text-text-muted">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Container>
      </section>
    </>
  );
}

function ProductCard({ product }: { product: Product }) {
    const imageSrc = product.images[0];

    return (
        <Link href={`/product/${product.slug}`} className="flex flex-col group">
            <div className="relative aspect-square bg-[#f0f4ef] rounded-xl overflow-hidden mb-4">
                {product.isBestseller && (
                    <span className="absolute top-3 left-3 z-10"><Badge>Bestseller</Badge></span>
                )}
                {imageSrc ? (
                    <Image 
                        src={imageSrc} 
                        alt={product.name} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                ) : (
                    <div className="absolute inset-0 bg-[#eaf3e8]" />
                )}
            </div>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-text-main">{product.name}</h3>
                    <p className="text-sm text-text-muted line-clamp-1">{product.description}</p>
                </div>
                <span className="text-lg font-semibold text-text-main">${product.price.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-1 mt-1">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-primary fill-primary" />
                ))}
                <span className="text-xs text-gray-400 ml-1">({product.reviewCount})</span>
            </div>
        </Link>
    )
}
