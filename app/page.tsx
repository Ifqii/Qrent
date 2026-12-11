import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { rupiah, satu } from "@/lib/format";

async function DaftarBarang() {
  const supabase = await createClient();
  const { data: barang, error } = await supabase
    .from("barang")
    .select("id, nama, harga_per_hari, area, kategori(emoji, nama), profil(nama)")
    .eq("aktif", true)
    .order("dibuat_pada", { ascending: false })
    .limit(24);

  if (error)
    return <p className="mt-4 text-red-600">Gagal memuat: {error.message}</p>;
  if (!barang?.length)
    return <p className="mt-4 text-gray-500">Belum ada iklan. Jadilah yang pertama memasang iklan.</p>;

  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {barang.map((b) => {
  const kat = satu(b.kategori);
  const pemilik = satu(b.profil);
  return (
    <li key={b.id} className="rounded-xl border p-4">
      <div className="text-3xl">{kat?.emoji}</div>
      <h2 className="mt-1 font-semibold">{b.nama}</h2>
      <p className="text-sm text-gray-500">
        {kat?.nama} · {b.area}
      </p>
      <p className="text-sm text-gray-500">
        Pemilik: {pemilik?.nama || "Tanpa nama"}
      </p>
      <p className="mt-2 font-bold text-teal-700">
        {rupiah(b.harga_per_hari)}{" "}
        <span className="text-sm font-normal">/ hari</span>
      </p>
    </li>
  );
})}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Sewa barang di sekitarmu</h1>
      <p className="mt-1 text-gray-600">Iklan terbaru di Qrent</p>
      <Suspense fallback={<p className="mt-4 text-gray-500">Memuat iklan…</p>}>
        <DaftarBarang />
      </Suspense>
    </main>
  );
}