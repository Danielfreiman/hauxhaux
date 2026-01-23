import { Product, Category, Post, Guide } from "@/types";

// --- MOCK DATA ---

const PRODUCTS: Product[] = [
  {
    id: "1",
    slug: "tsunu-rape",
    name: "Tsunu Rapé",
    description: "Strong & Grounding. A powerful blend for clarity and alignment.",
    price: 35.00,
    rating: 4.9,
    reviewCount: 124,
    images: ["https://images.unsplash.com/photo-1615485925763-867862f80d56?auto=format&fit=crop&q=80&w=800"],
    category: "rape-snuff",
    isBestseller: true,
    attributes: { strength: "Strong", origin: "Yawanawa Tribe", weight: ["10g", "20g"] }
  },
  {
    id: "2",
    slug: "bamboo-kuripe",
    name: "Bamboo Kuripe",
    description: "Classic Self-Applicator. Handcrafted from treated bamboo.",
    price: 24.00,
    rating: 5.0,
    reviewCount: 89,
    images: ["https://images.unsplash.com/photo-1544367563-12123d832d34?auto=format&fit=crop&q=80&w=800"],
    category: "kuripe-pipes",
    attributes: { origin: "Handmade" }
  },
  {
    id: "3",
    slug: "fresh-sananga",
    name: "Fresh Sananga",
    description: "Medium Strength. Vision clearing and focus enhancing.",
    price: 42.00,
    rating: 4.8,
    reviewCount: 45,
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=800"],
    category: "sananga",
    attributes: { strength: "Medium" }
  },
  {
    id: "4",
    slug: "yawanawa-forca",
    name: "Yawanawa Força",
    description: "A powerful and feminine blend from the Yawanawa tribe. Known for its clearing properties and ability to center the mind.",
    price: 45.00,
    rating: 4.9,
    reviewCount: 42,
    images: ["https://images.unsplash.com/photo-1611080541599-8c6dbde6edb8?auto=format&fit=crop&q=80&w=800"],
    category: "rape-snuff",
    isNew: true,
    attributes: { strength: "Very Strong", origin: "Yawanawa", weight: ["10g", "20g"] }
  }
];

const CATEGORIES: Category[] = [
  { id: "1", slug: "rape-snuff", name: "Rapé Snuff", description: "Sacred medicinal snuff", image: "https://images.unsplash.com/photo-1615485925763-867862f80d56?auto=format&fit=crop&q=80&w=600" },
  { id: "2", slug: "kuripe-pipes", name: "Kuripe Pipes", description: "Self-application pipes", image: "https://images.unsplash.com/photo-1544367563-12123d832d34?auto=format&fit=crop&q=80&w=600" },
  { id: "3", slug: "sananga", name: "Sananga", description: "Sacred eye drops", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600" },
  { id: "4", slug: "incense", name: "Incense", description: "Ceremonial incense", image: "https://images.unsplash.com/photo-1602167980888-067643e9365a?auto=format&fit=crop&q=80&w=600" },
];

const POSTS: Post[] = [
  {
    id: "1",
    slug: "sourcing-sustainably",
    title: "Sourcing Sustainably: Partnership with the Yawanawa Tribe",
    excerpt: "We travel deep into the Amazon to meet with our partners and ensure fair trade practices.",
    content: "<p>Full article content here...</p>",
    coverImage: "https://images.unsplash.com/photo-1596395819057-d37f374e2d35?auto=format&fit=crop&q=80&w=800",
    date: "May 12, 2023",
    readTime: "5 min read",
    category: "Sustainability",
    author: { name: "Haux Team" }
  },
  {
    id: "2",
    slug: "understanding-sananga",
    title: "Understanding Sananga: Uses and Benefits",
    excerpt: "Known as lightning in the eyes, Sananga is used for spiritual insight.",
    content: "<p>Full article content here...</p>",
    coverImage: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=800",
    date: "June 04, 2023",
    readTime: "4 min read",
    category: "Ingredients",
    author: { name: "Haux Team" }
  }
];

const GUIDE: Guide = {
    id: "1",
    slug: "what-is-rape",
    title: "The Sacred Breath: Understanding Rapé",
    description: "A comprehensive guide to the history, sacred ingredients, traditional application, and safe conscious use of Amazonian snuff.",
    coverImage: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=1200",
    content: "Intro content...",
    sections: [
        { id: "history", title: "History & Origins", content: "Rapé (pronounced ha-peh) is a sacred shamanic snuff..." },
        { id: "ingredients", title: "The Ingredients", content: "The base of most Rapé blends is Nicotiana rustica..." },
        { id: "ritual", title: "Ritual & Application", content: "Rapé is traditionally administered through a bamboo or bone pipe..." },
        { id: "safety", title: "Conscious Use", content: "Rapé is a medicine, not a recreational substance..." },
    ]
};

// --- API METHODS ---

export async function getHomeData() {
    return {
        featuredProducts: PRODUCTS.filter(p => p.isBestseller),
        categories: CATEGORIES
    };
}

export async function getAllCategories() {
    return CATEGORIES;
}

export async function getCategory(slug: string) {
    const category = CATEGORIES.find(c => c.slug === slug);
    const products = PRODUCTS.filter(p => p.category === slug || slug === "all"); // Simple mock filter
    return { category, products };
}

export async function getAllProducts() {
    return PRODUCTS;
}

export async function getProduct(slug: string) {
    return PRODUCTS.find(p => p.slug === slug);
}

export async function getAllPosts() {
    return POSTS;
}

export async function getPost(slug: string) {
    return POSTS.find(p => p.slug === slug);
}

export async function getGuide(slug: string) {
    if (slug === GUIDE.slug) return GUIDE;
    return null;
}