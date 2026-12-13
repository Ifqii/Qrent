import Link from "next/link";
import { Suspense } from "react";
import { btn } from "@/lib/ui";

async function Pesan({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  return ok === "1" ? (
    <>
      <p className="text-5xl">✅</p>
      <h1 className="mt-4 text-2xl font-bold">Laporan diterima</h1>
      <p className="mt-2 text-muted">Terima kasih. Tim Qrent akan meninjau laporanmu.</p>
    </>
  ) : (
    <>
      <p className="text-5xl">⚠️</p>
      <h1 className="mt-4 text-2xl font-bold">Laporan belum terkirim</h1>
      <p className="mt-2 text-muted">Pastikan keterangan minimal 10 karakter, lalu coba lagi.</p>
    </>
  );
}

export default function Terkirim({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <Suspense fallback={<p className="text-muted">Memuat…</p>}>
        <Pesan searchParams={searchParams} />
      </Suspense>
      <Link href="/" className={`${btn} mt-6`}>Kembali ke beranda</Link>
    </main>
  );
}