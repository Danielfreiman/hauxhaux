import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "../styles/globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";
import React from "react";

const inter = Inter({ 
    subsets: ["latin"], 
    variable: "--font-inter",
    display: 'swap', 
});

const playfair = Playfair_Display({ 
    subsets: ["latin"], 
    variable: "--font-playfair",
    display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    template: "%s | Haux Haux Shop",
    default: "Haux Haux Shop | Sacred Medicines of the Forest",
  },
  description: "Ethically sourced Rapé, Kuripe, and Sananga directly from the Yawanawá and Huni Kuin tribes.",
  openGraph: {
    siteName: "Haux Haux Shop",
    type: "website",
    locale: "en_US",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`light ${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "Haux Haux Shop",
            "url": process.env.NEXT_PUBLIC_SITE_URL,
            "logo": `${process.env.NEXT_PUBLIC_SITE_URL}/logo.png`,
            "sameAs": ["https://instagram.com/hauxhaux"]
        }} />
        <Header />
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
