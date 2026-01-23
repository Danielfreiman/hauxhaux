import Link from "next/link";
import { Container } from "@/components/ui/design-system";
import { Trees } from "lucide-react";
import { getAllCategories } from "@/lib/api";

export default async function Footer() {
  const categories = await getAllCategories();
  const topCategories = categories.slice(0, 3);

  return (
    <footer className="bg-white border-t border-[#eaf3e8] pt-16 pb-8 mt-auto">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-text-main">
              <Trees className="w-8 h-8 text-primary" />
              <span className="font-serif text-2xl font-bold">Haux Haux</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Premium, ethical e-commerce for authentic Amazonian ceremonial products. Connecting you to the forest.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-text-main mb-4">Shop</h4>
            <ul className="flex flex-col gap-3 text-sm text-gray-500">
              {topCategories.length > 0 ? (
                topCategories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/category/${category.slug}`}
                      className="hover:text-primary transition-colors"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-xs uppercase tracking-widest">No categories yet</li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-text-main mb-4">Support</h4>
            <ul className="flex flex-col gap-3 text-sm text-gray-500">
              <li><Link href="#" className="hover:text-primary transition-colors">Shipping Policy</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-text-main mb-4">Stay Connected</h4>
            <p className="text-sm text-gray-500 mb-4">Join our newsletter for updates on new arrivals and tribe stories.</p>
            <form className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="bg-[#f9fbf8] border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button className="bg-text-main text-white font-bold py-2.5 rounded-lg hover:bg-primary hover:text-text-main transition-colors text-sm">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>(c) 2024 Haux Haux Shop. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-text-main">Privacy Policy</Link>
            <Link href="#" className="hover:text-text-main">Terms of Service</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
