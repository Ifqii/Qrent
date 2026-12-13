import Link from "next/link";
import { btn } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-6xl">🔍</p>
      <h1 className="mt-4 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
      <Link href="/" className={`${btn} mt-6`}>Kembali ke beranda</Link>
    </main>
  );
}