import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import BarangCard, { type BarangItem } from "@/components/BarangCard";
import FilterBar from "@/components/FilterBar";
import PetaBarang, { type Titik } from "@/components/PetaBarang";
import { rupiah } from "@/lib/format";

type SP = Promise<Record<string, string | string[] | undefined>>;

async function Hasil({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const ambil = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = ambil("q").slice(0, 60);
  const kat = ambil("kat");
  const lat = Number(ambil("lat"));
  const lng = Number(ambil("lng"));
  const adaPusat =
    ambil("lat") !== "" && ambil("lng") !== "" && Number.isFinite(lat) && Number.isFinite(lng);
  const km = Math.min(50, Math.max(1, Number(ambil("km")) || 5));

  const supabase = await createClient();
  const [{ data: kategori }, { data, error }] = await Promise.all([
    supabase.from("kategori").select("id, nama, emoji").order("id"),
    supabase.rpc("cari_barang", {
      p_q: q || null,
      p_kategori: Number(kat) || null,
      p_lat: adaPusat ? lat : null,
      p_lng: adaPusat ? lng : null,
      p_radius_km: adaPusat ? km : null,
    }),
  ]);

  const barang = (data ?? []) as BarangItem[];
  const titik: Titik[] = barang
    .filter((b) => b.lat != null && b.lng != null)
    .map((b) => ({
      id: b.id,
      nama: b.nama,
      lat: b.lat as number,
      lng: b.lng as number,
      emoji: b.kategori_emoji ?? "📦",
      harga: rupiah(b.harga_per_hari) + " / hari",
    }));

  return (
    <>
      <FilterBar
        kategori={kategori ?? []}
        awal={{ q, kat, km: String(km), lat: adaPusat ? String(lat) : "", lng: adaPusat ? String(lng) : "" }}
      />
      {error && <p className="mt-4 text-red-600">Gagal memuat: {error.message}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {barang.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
              Tidak ada iklan yang cocok. Coba ubah pencarian atau perbesar radius.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {barang.map((b) => (
                <li key={b.id}><BarangCard b={b} /></li>
              ))}
            </ul>
          )}
        </div>
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-20">
            <PetaBarang
              titik={titik}
              pusat={adaPusat ? { lat, lng } : null}
              radiusKm={adaPusat ? km : null}
            />
            <p className="mt-2 text-xs text-muted">
              Lokasi di peta adalah perkiraan. Alamat lengkap tampil setelah sewa disetujui.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Home({ searchParams }: { searchParams: SP }) {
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
        <h2 className="mb-5 text-xl font-bold">Temukan barang</h2>
        <Suspense fallback={<p className="text-muted">Memuat iklan…</p>}>
          <Hasil searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}