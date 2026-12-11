import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import BarangCard, { type BarangItem } from "@/components/BarangCard";

async function DaftarBarang() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("barang")
    .select("id, nama, harga_per_hari, area, foto, kategori(emoji, nama), profil(nama)")
    .eq("aktif", true)
    .order("dibuat_pada", { ascending: false })
    .limit(24);

  if (error) return <p className="text-red-600">Gagal memuat: {error.message}</p>;
  const barang = (data ?? []) as BarangItem[];
  if (!barang.length)
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
        Belum ada iklan. Jadilah yang pertama memasang iklan.
      </p>
    );

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {barang.map((b) => (
        <li key={b.id}><BarangCard b={b} /></li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-600 to-brand-700 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
            Sewa apa saja, dari orang di sekitarmu.
          </h1>
          <p className="mt-4 max-w-xl text-brand-100">
            Butuh tenda, proyektor, atau perlengkapan pesta untuk sebentar? Sewa saja.
            Punya barang menganggur? Jadikan penghasilan.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#iklan" className="inline-flex rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50">
              Lihat barang
            </a>
            <Link href="/iklan/baru" className="inline-flex rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold hover:bg-white/10">
              Sewakan barangmu
            </Link>
          </div>
        </div>
      </section>

      <main id="iklan" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-10">
        <h2 className="mb-5 text-xl font-bold">Iklan terbaru</h2>
        <Suspense fallback={<p className="text-muted">Memuat iklan…</p>}>
          <DaftarBarang />
        </Suspense>
      </main>
    </>
  );
}