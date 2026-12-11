import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fotoUrl, rupiah, satu } from "@/lib/format";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();

  const supabase = await createClient();
  const { data: b } = await supabase
    .from("barang")
    .select("id, nama, deskripsi, harga_per_hari, nilai_barang, area, foto, kategori(emoji, nama), profil(nama)")
    .eq("id", num)
    .eq("aktif", true)
    .maybeSingle();
  if (!b) notFound();

  const kat = satu(b.kategori);
  const pemilik = satu(b.profil);
  const foto: string[] = b.foto ?? [];

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-brand-50">
          {foto[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fotoUrl(foto[0])} alt={b.nama} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-7xl">{kat?.emoji}</div>
          )}
        </div>
        {foto.length > 1 && (
          <div className="mt-3 grid grid-cols-3 gap-3">
            {foto.slice(1).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p} src={fotoUrl(p)} alt="" className="aspect-[4/3] rounded-xl object-cover" />
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-2">
        <p className="text-sm font-medium text-muted">{kat?.emoji} {kat?.nama}</p>
        <h1 className="mt-1 text-2xl font-bold">{b.nama}</h1>
        <p className="mt-3 text-3xl font-extrabold text-brand-700">
          {rupiah(b.harga_per_hari)}
          <span className="text-base font-normal text-muted"> / hari</span>
        </p>

        <dl className="mt-5 space-y-2 rounded-2xl border border-line bg-white p-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Pemilik</dt><dd className="font-semibold">{pemilik?.nama || "Tanpa nama"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Perkiraan area</dt><dd className="font-semibold">{b.area}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Nilai barang</dt><dd className="font-semibold">{rupiah(b.nilai_barang)}</dd></div>
        </dl>

        {b.deskripsi && <p className="mt-5 whitespace-pre-line text-sm leading-relaxed">{b.deskripsi}</p>}

        <button disabled className="mt-6 w-full rounded-xl bg-brand-600 py-3 font-semibold text-white opacity-50">
          Ajukan sewa (segera hadir)
        </button>
        <p className="mt-2 text-center text-xs text-muted">Alamat lengkap tampil setelah pemilik menyetujui sewa.</p>
      </div>
    </div>
  );
}

export default function BarangPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<p className="text-muted">Memuat…</p>}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}