import { getAllCategories, getCategory } from "@/lib/api";
import { Container, Button } from "@/components/ui/design-system";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { Metadata } from "next";

export const revalidate = 21600; // 6 hours

export async function generateStaticParams() {
  const categories = await getAllCategories();
  // Include 'all' path
  return [{ slug: 'all' }, ...categories.map((c) => ({ slug: c.slug }))];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { category } = await getCategory(params.slug);
  const title = category ? category.name : "All Products";
  
  return {
    title,
    description: category?.description || "Browse our authentic Amazonian medicines.",
    openGraph: {
        images: category?.image ? [category.image] : []
    }
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const { category, products } = await getCategory(params.slug);
  const title = category ? category.name : "All Products";
  const description =
    category?.description || "Authentic, ethically sourced ceremonial products from the Amazonian tribes.";

  return (
    <div className="py-10">
      <Container>
        <div className="mb-8">
            <div className="flex items-center gap-2 text-sm text-text-muted mb-4">
                <Link href="/" className="hover:text-primary">Home</Link>
                <span>/</span>
                <span className="text-text-main">Shop</span>
                <span>/</span>
                <span className="font-medium">{title}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-text-main mb-4">{title}</h1>
            <p className="text-gray-600 max-w-2xl text-lg">
                {description}
            </p>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#eaf3e8] py-4 mb-8">
            <div className="flex items-center gap-6">
                 {/* Mock Filters */}
                 <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">Tribe</span>
                 </div>
                 <div className="flex gap-2">
                    <span className="px-3 py-1 bg-[#eaf3e8] rounded-full text-xs font-bold text-text-main flex items-center gap-1">
                        Yawanawa <span className="text-primary hover:text-red-500 cursor-pointer">×</span>
                    </span>
                 </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
                <span className="text-text-muted">{products.length} Products</span>
                <span className="text-gray-300">|</span>
                <span className="text-text-main font-medium cursor-pointer">Sort by: Featured</span>
            </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
                <div key={product.id} className="group">
                    <Link href={`/product/${product.slug}`}>
                        <div className="relative aspect-[4/5] bg-[#f6f8f6] rounded-xl overflow-hidden mb-4">
                            {product.isNew && <span className="absolute top-3 left-3 bg-primary text-text-main text-[10px] font-bold px-2 py-0.5 rounded uppercase">New</span>}
                            {product.images[0] ? (
                                <Image 
                                    src={product.images[0]} 
                                    alt={product.name} 
                                    fill 
                                    className="object-cover group-hover:scale-105 transition-transform duration-500" 
                                />
                            ) : (
                                <div className="absolute inset-0 bg-[#eaf3e8]" />
                            )}
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'text-primary fill-primary' : 'text-gray-300'}`} />
                                ))}
                                <span className="text-xs text-gray-400">({product.reviewCount})</span>
                            </div>
                            <p className="text-xs font-bold text-primary uppercase tracking-wide">{product.attributes?.origin || "Amazon"}</p>
                            <h3 className="text-lg font-bold text-text-main leading-tight">{product.name}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2">{product.description}</p>
                            <p className="text-lg font-semibold text-text-main mt-2">${product.price.toFixed(2)}</p>
                        </div>
                    </Link>
                </div>
            ))}
        </div>
        
        <div className="mt-16 flex justify-center">
            <Button variant="outline">Load More Products</Button>
        </div>
      </Container>
    </div>
  );
}
