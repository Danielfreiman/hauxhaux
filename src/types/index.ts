export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  images: string[];
  category: string;
  isBestseller?: boolean;
  isNew?: boolean;
  attributes?: {
    strength?: string;
    origin?: string;
    weight?: string[];
  };
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // HTML or Markdown
  coverImage: string;
  date: string;
  readTime: string;
  category: string;
  author: {
    name: string;
    image?: string;
  };
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverImage: string;
  content: string;
  sections: { id: string; title: string; content: string }[];
}