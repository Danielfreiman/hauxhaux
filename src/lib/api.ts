import { Product, Category, Post, Guide } from "@/types";

const WC_API_URL = process.env.WOOCOMMERCE_API_URL;
const WC_CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY;
const WC_CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET;
const WP_API_URL = process.env.WORDPRESS_API_URL || deriveWpApiUrl(WC_API_URL);
const WP_JWT_TOKEN = process.env.WORDPRESS_JWT_TOKEN;

const PER_PAGE = 100;
const MAX_PAGES = 50;

type WooImage = {
  src?: string;
};

type WooCategory = {
  id: number;
  slug: string;
  name: string;
  description?: string;
  image?: WooImage | null;
};

type WooAttribute = {
  name?: string;
  options?: string[];
};

type WooProduct = {
  id: number;
  slug: string;
  name: string;
  description?: string;
  short_description?: string;
  price?: string;
  regular_price?: string;
  average_rating?: string;
  rating_count?: number;
  images?: WooImage[];
  categories?: { id: number; slug: string; name: string }[];
  featured?: boolean;
  attributes?: WooAttribute[];
};

type WpPost = {
  id: number;
  slug: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  date?: string;
  _embedded?: {
    author?: { name?: string }[];
    "wp:featuredmedia"?: { source_url?: string }[];
    "wp:term"?: Array<{ taxonomy?: string; name?: string }[]>;
  };
};

function normalizeBaseUrl(url?: string) {
  return url ? url.replace(/\/+$/, "") : "";
}

function deriveWpApiUrl(wcApiUrl?: string) {
  if (!wcApiUrl) return "";
  return wcApiUrl.replace(/\/wp-json\/wc\/v\d+\/?$/, "/wp-json/wp/v2");
}

function buildUrl(baseUrl: string, path: string, params?: Record<string, string | number | boolean | undefined>) {
  const url = new URL(`${normalizeBaseUrl(baseUrl)}/${path.replace(/^\//, "")}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

function getWooConfig() {
  if (!WC_API_URL) {
    throw new Error("Missing WOOCOMMERCE_API_URL.");
  }
  if (!WC_CONSUMER_KEY || !WC_CONSUMER_SECRET) {
    throw new Error("Missing WooCommerce API credentials.");
  }
  const auth = Buffer.from(`${WC_CONSUMER_KEY}:${WC_CONSUMER_SECRET}`).toString("base64");
  return { baseUrl: normalizeBaseUrl(WC_API_URL), auth };
}

function getWpBaseUrl() {
  if (!WP_API_URL) {
    throw new Error("Missing WORDPRESS_API_URL.");
  }
  return normalizeBaseUrl(WP_API_URL);
}

async function fetchWoo<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T> {
  const { baseUrl, auth } = getWooConfig();
  const url = buildUrl(baseUrl, path, params);
  const response = await fetch(url, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`WooCommerce API error (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

async function fetchAllWoo<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = await fetchWoo<T[]>(path, { ...params, per_page: PER_PAGE, page });
    items.push(...batch);
    if (batch.length < PER_PAGE) break;
  }
  return items;
}

async function fetchWp<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T> {
  const baseUrl = getWpBaseUrl();
  const url = buildUrl(baseUrl, path, params);
  const headers: Record<string, string> = {};

  if (WP_JWT_TOKEN) {
    headers.Authorization = `Bearer ${WP_JWT_TOKEN}`;
  }

  const response = await fetch(url, { headers });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`WordPress API error (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

async function fetchAllWp<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const batch = await fetchWp<T[]>(path, { ...params, per_page: PER_PAGE, page });
    items.push(...batch);
    if (batch.length < PER_PAGE) break;
  }
  return items;
}

function stripHtml(input: string) {
  return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function decodeHtmlEntities(input: string) {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function cleanText(input?: string) {
  return decodeHtmlEntities(stripHtml(input || ""));
}

function parsePrice(...values: Array<string | undefined>) {
  for (const value of values) {
    if (!value) continue;
    const parsed = Number.parseFloat(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

function getAttributeValue(attributes: WooAttribute[] | undefined, name: string) {
  const match = attributes?.find((attr) => attr.name?.toLowerCase() === name.toLowerCase());
  return match?.options?.[0];
}

function getAttributeValues(attributes: WooAttribute[] | undefined, name: string) {
  const match = attributes?.find((attr) => attr.name?.toLowerCase() === name.toLowerCase());
  return match?.options?.length ? match.options : undefined;
}

function normalizeProduct(product: WooProduct): Product {
  const images = (product.images || []).map((img) => img.src).filter(Boolean) as string[];
  const categorySlug = product.categories?.[0]?.slug || "";
  const attributes: Product["attributes"] = {
    strength: getAttributeValue(product.attributes, "strength"),
    origin: getAttributeValue(product.attributes, "origin"),
    weight: getAttributeValues(product.attributes, "weight"),
  };

  return {
    id: String(product.id),
    slug: product.slug,
    name: product.name,
    description: cleanText(product.short_description || product.description),
    price: parsePrice(product.price, product.regular_price),
    rating: Number.parseFloat(product.average_rating || "0"),
    reviewCount: product.rating_count || 0,
    images,
    category: categorySlug,
    isBestseller: Boolean(product.featured),
    attributes: Object.values(attributes).some(Boolean) ? attributes : undefined,
  };
}

function normalizeCategory(category: WooCategory): Category {
  return {
    id: String(category.id),
    slug: category.slug,
    name: category.name,
    description: cleanText(category.description),
    image: category.image?.src || "",
  };
}

function estimateReadTime(html: string) {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function formatDate(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function extractPostCategory(embedded: WpPost["_embedded"]) {
  const terms = embedded?.["wp:term"] || [];
  for (const group of terms) {
    const category = group?.find((term) => term.taxonomy === "category");
    if (category?.name) return category.name;
  }
  return "Updates";
}

function normalizePost(post: WpPost): Post {
  const contentHtml = post.content?.rendered || "";
  const title = cleanText(post.title?.rendered);
  const excerpt = cleanText(post.excerpt?.rendered) || cleanText(contentHtml).slice(0, 160);
  const coverImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "";
  const authorName = post._embedded?.author?.[0]?.name || "Haux Team";
  const categoryName = extractPostCategory(post._embedded);

  return {
    id: String(post.id),
    slug: post.slug,
    title,
    excerpt,
    content: contentHtml,
    coverImage,
    date: formatDate(post.date),
    readTime: estimateReadTime(contentHtml),
    category: categoryName,
    author: {
      name: authorName,
    },
  };
}

export async function getHomeData() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(),
    getAllCategories(),
  ]);

  return {
    featuredProducts,
    categories,
  };
}

async function getFeaturedProducts() {
  const products = await fetchWoo<WooProduct[]>("products", {
    featured: true,
    status: "publish",
    per_page: 8,
  });
  return products.map(normalizeProduct);
}

export async function getAllCategories() {
  const categories = await fetchAllWoo<WooCategory>("products/categories", {
    hide_empty: true,
  });
  return categories.map(normalizeCategory);
}

export async function getCategory(slug: string) {
  if (slug === "all") {
    const products = await getAllProducts();
    return { category: null, products };
  }

  const categories = await fetchWoo<WooCategory[]>("products/categories", { slug });
  const category = categories[0] ? normalizeCategory(categories[0]) : null;
  if (!category) {
    return { category: null, products: [] as Product[] };
  }

  const products = await fetchAllWoo<WooProduct>("products", {
    category: categories[0].id,
    status: "publish",
  });

  return { category, products: products.map(normalizeProduct) };
}

export async function getAllProducts() {
  const products = await fetchAllWoo<WooProduct>("products", { status: "publish" });
  return products.map(normalizeProduct);
}

export async function getProduct(slug: string) {
  const products = await fetchWoo<WooProduct[]>("products", { slug, status: "publish" });
  return products[0] ? normalizeProduct(products[0]) : null;
}

export async function getAllPosts() {
  const posts = await fetchAllWp<WpPost>("posts", {
    status: "publish",
    _embed: 1,
  });
  return posts.map(normalizePost);
}

export async function getPost(slug: string) {
  const posts = await fetchWp<WpPost[]>("posts", {
    slug,
    status: "publish",
    _embed: 1,
  });
  return posts[0] ? normalizePost(posts[0]) : null;
}

const GUIDE: Guide = {
  id: "1",
  slug: "what-is-rape",
  title: "The Sacred Breath: Understanding Rape",
  description:
    "A comprehensive guide to the history, sacred ingredients, traditional application, and safe conscious use of Amazonian snuff.",
  coverImage:
    "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=1200",
  content: "Intro content...",
  sections: [
    { id: "history", title: "History & Origins", content: "Rape is a sacred shamanic snuff..." },
    {
      id: "ingredients",
      title: "The Ingredients",
      content: "The base of most blends is Nicotiana rustica...",
    },
    {
      id: "ritual",
      title: "Ritual & Application",
      content: "Traditionally administered through a bamboo or bone pipe...",
    },
    { id: "safety", title: "Conscious Use", content: "This is a medicine, not a recreational substance..." },
  ],
};

export async function getGuide(slug: string) {
  if (slug === GUIDE.slug) return GUIDE;
  return null;
}
