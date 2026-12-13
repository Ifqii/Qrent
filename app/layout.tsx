import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import "./globals.css";
import Link from "next/link";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Qrent – Sewa barang di sekitarmu",
  description: "Temukan dan sewakan barang dengan mudah di sekitarmu.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Suspense
          fallback={<div className="h-14 border-b border-line bg-white" />}
        >
          <Navbar />
        </Suspense>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line py-6 text-center text-sm text-muted">
          © Qrent ·{" "}
          <Link href="/syarat" className="hover:text-brand-600">
            Syarat penggunaan
          </Link>{" "}
          ·{" "}
          <Link href="/privasi" className="hover:text-brand-600">
            Kebijakan privasi
          </Link>
        </footer>
      </body>
    </html>
  );
}
