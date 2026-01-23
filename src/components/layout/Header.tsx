"use client";

import Link from "next/link";
import { ShoppingBag, Search, User, Menu, Trees } from "lucide-react";
import { Container } from "@/components/ui/design-system";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

export default function Header() {
  const pathname = usePathname();
  const isTransparent = pathname === "/"; // Transparent only on home

  return (
    <>
        <div className="w-full bg-white border-b border-[#eaf3e8] text-center py-2 hidden sm:block">
            <p className="text-text-muted text-xs font-medium tracking-wider uppercase">
                Global Shipping • Secure Checkout • Verified Authentic • Fair Trade
            </p>
        </div>
        <header className={clsx(
            "sticky top-0 z-50 w-full transition-all duration-300 border-b border-[#eaf3e8]",
            isTransparent ? "bg-white/95 backdrop-blur-md" : "bg-white/95 backdrop-blur-md"
        )}>
        <Container>
            <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
                <Trees className="w-8 h-8 text-primary" />
                <h2 className="font-serif text-2xl font-bold tracking-tight text-text-main">Haux Haux</h2>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
                {['Shop', 'Learn', 'About', 'Wholesale'].map((item) => (
                <Link 
                    key={item} 
                    href={item === 'Shop' ? '/category/all' : item === 'Learn' ? '/blog' : '#'}
                    className="text-sm font-medium hover:text-primary transition-colors text-text-main"
                >
                    {item}
                </Link>
                ))}
            </nav>

            {/* Icons */}
            <div className="flex items-center gap-2">
                <button className="p-2 rounded-full hover:bg-[#eaf3e8] text-text-main">
                <Search className="w-5 h-5" />
                </button>
                <button className="hidden sm:block p-2 rounded-full hover:bg-[#eaf3e8] text-text-main">
                <User className="w-5 h-5" />
                </button>
                <button className="relative p-2 rounded-full hover:bg-[#eaf3e8] text-text-main group">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full"></span>
                </button>
                <button className="md:hidden p-2 text-text-main">
                    <Menu className="w-6 h-6" />
                </button>
            </div>
            </div>
        </Container>
        </header>
    </>
  );
}