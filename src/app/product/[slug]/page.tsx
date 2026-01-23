import { getAllProducts, getProduct } from "@/lib/api";
import { Container, Button } from "@/components/ui/design-system";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Star, Leaf } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import { Metadata } from "next";

export const revalidate = 7200; // 2 hours

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return {};
  
  return {
    title: product.name,
    description: product.description,
    openGraph: {
        images: product.images
    }
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);
  
  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0];
  const secondaryImages = product.images.slice(1, 3);

  // Schema Markup
  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": product.images,
    "description": product.description,
    "sku": product.id,
    "brand": { "@type": "Brand", "name": "Haux Haux" },
    "offers": {
      "@type": "Offer",
      "url": `${process.env.NEXT_PUBLIC_SITE_URL}/product/${product.slug}`,
      "priceCurrency": "USD",
      "price": product.price,
      "availability": "https://schema.org/InStock"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": product.rating,
      "reviewCount": product.reviewCount
    }
  };

  return (
    <div className="py-10">
      <JsonLd data={productSchema} />
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16">
            {/* Gallery */}
            <div className="col-span-1 lg:col-span-7 flex flex-col gap-4">
                <div className="w-full aspect-[4/3] rounded-xl bg-gray-100 overflow-hidden relative">
                     {primaryImage ? (
                        <Image src={primaryImage} alt={product.name} fill className="object-cover" priority />
                     ) : (
                        <div className="absolute inset-0 bg-[#eaf3e8]" />
                     )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                     {secondaryImages.map((image) => (
                        <div key={image} className="aspect-square bg-gray-100 rounded-xl overflow-hidden relative">
                            <Image src={image} alt={product.name} fill className="object-cover" />
                        </div>
                     ))}
                     {secondaryImages.length < 2 &&
                        Array.from({ length: 2 - secondaryImages.length }).map((_, index) => (
                            <div key={`placeholder-${index}`} className="aspect-square bg-gray-100 rounded-xl"></div>
                        ))}
                </div>
            </div>

            {/* Info */}
            <div className="col-span-1 lg:col-span-5 relative">
                <div className="lg:sticky lg:top-24 flex flex-col gap-6">
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#eaf3e8] text-xs font-semibold uppercase tracking-wide">
                                <Leaf className="w-3 h-3" /> Ethical Sourcing
                            </span>
                            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#eaf3e8] text-xs font-semibold uppercase tracking-wide">
                                Handmade
                            </span>
                        </div>
                        
                        <h1 className="text-3xl md:text-4xl font-bold font-serif text-text-main">{product.name}</h1>
                        
                        <div className="flex items-center gap-4">
                            <span className="text-2xl font-medium">${product.price.toFixed(2)}</span>
                            <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
                                <span className="text-sm underline cursor-pointer hover:text-primary">({product.reviewCount} Reviews)</span>
                            </div>
                        </div>

                        <p className="text-gray-600 leading-relaxed">{product.description}</p>
                    </div>

                    <div className="h-px bg-gray-200 w-full" />

                    {/* Selectors */}
                    <div className="space-y-3">
                        <label className="text-sm font-semibold">Select Weight</label>
                        <div className="flex gap-3">
                            {['10g', '20g'].map((w, i) => (
                                <button key={w} className={`flex-1 py-3 px-4 rounded-lg border-2 font-bold transition-all ${i===0 ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 hover:border-primary'}`}>
                                    {w}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex w-32 items-center rounded-lg border border-gray-200 h-12">
                             <button className="w-10 h-full flex items-center justify-center hover:text-primary">-</button>
                             <input className="w-full text-center border-none bg-transparent font-medium" value="1" readOnly />
                             <button className="w-10 h-full flex items-center justify-center hover:text-primary">+</button>
                        </div>
                        <Button className="flex-1">Add to Cart - ${product.price.toFixed(2)}</Button>
                    </div>

                    {/* Accordions (Simplified) */}
                    <div className="space-y-2 pt-4">
                        {['What it is', 'Ingredients', 'Usage & Safety'].map((item) => (
                            <details key={item} className="group border border-gray-200 rounded-lg open:bg-gray-50">
                                <summary className="flex cursor-pointer items-center justify-between p-4 font-medium transition-colors">
                                    {item} <span className="group-open:rotate-180 transition-transform">▼</span>
                                </summary>
                                <div className="px-4 pb-4 text-sm text-gray-600">
                                    Content description for {item}...
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </Container>
    </div>
  );
}
