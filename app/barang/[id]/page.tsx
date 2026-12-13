import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fotoUrl, rupiah, satu, tgl } from "@/lib/format";
import FormSewa from "@/components/FormSewa";
import PetaBarang from "@/components/PetaBarang";
import FormLapor from "@/components/FormLapor";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();

  const supabase = await createClient();
  const [{ data: b }, { data: klaim }, { data: terisi }] = await Promise.all([
    supabase
      .from("barang")
      .select(
        "id, pemilik_id, nama, deskripsi, harga_per_hari, nilai_barang, area, lat, lng, foto, kategori(emoji, nama), profil(nama)",
      )
      .eq("id", num)
      .eq("aktif", true)
      .maybeSingle(),
    supabase.auth.getClaims(),
    supabase.rpc("tanggal_terisi", { p_barang: num }),
  ]);
  if (!b) notFound();

  const uid = klaim?.claims?.sub;
  const kat = satu(b.kategori);
  const pemilik = satu(b.profil);
  const foto: string[] = b.foto ?? [];
  const [{ data: rt }, { data: ulasanList }] = await Promise.all([
    supabase
      .from("rating_pemilik")
      .select("rata, jumlah")
      .eq("pemilik_id", b.pemilik_id)
      .maybeSingle(),
    supabase
      .from("ulasan")
      .select("id, bintang, komentar, penilai:profil!penilai_id(nama)")
      .eq("pemilik_id", b.pemilik_id)
      .order("dibuat_pada", { ascending: false })
      .limit(5),
  ]);
  const hariIni = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Jakarta",
  });
  const daftarTerisi = (
    (terisi ?? []) as { mulai: string; selesai: string }[]
  ).map((r) =>
    r.mulai === r.selesai
      ? tgl(r.mulai)
      : `${tgl(r.mulai)} – ${tgl(r.selesai)}`,
  );

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-brand-50">
          {foto[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fotoUrl(foto[0])}
              alt={b.nama}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-7xl">
              {kat?.emoji}
            </div>
          )}
        </div>
        {foto.length > 1 && (
          <div className="mt-3 grid grid-cols-3 gap-3">
            {foto.slice(1).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p}
                src={fotoUrl(p)}
                alt=""
                className="aspect-[4/3] rounded-xl object-cover"
              />
            ))}
          </div>
        )}
        {b.lat != null && b.lng != null && (
          <div className="mt-6">
            <h2 className="mb-2 font-semibold">Perkiraan lokasi</h2>
            <PetaBarang
              titik={[
                {
                  id: b.id,
                  nama: b.nama,
                  lat: b.lat,
                  lng: b.lng,
                  emoji: kat?.emoji ?? "📦",
                  harga: rupiah(b.harga_per_hari) + " / hari",
                },
              ]}
              pusat={null}
              radiusKm={null}
              tinggi="h-56"
            />
          </div>
        )}
      </div>

      <div className="lg:col-span-2">
        <p className="text-sm font-medium text-muted">
          {kat?.emoji} {kat?.nama}
        </p>
        <h1 className="mt-1 text-2xl font-bold">{b.nama}</h1>
        <p className="mt-3 text-3xl font-extrabold text-brand-700">
          {rupiah(b.harga_per_hari)}
          <span className="text-base font-normal text-muted"> / hari</span>
        </p>

        <dl className="mt-5 space-y-2 rounded-2xl border border-line bg-white p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Pemilik</dt>
            <dd className="font-semibold">{pemilik?.nama || "Tanpa nama"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Perkiraan area</dt>
            <dd className="font-semibold">{b.area}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Nilai barang</dt>
            <dd className="font-semibold">{rupiah(b.nilai_barang)}</dd>
          </div>
        </dl>

        <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
          <p className="font-semibold">
            {rt
              ? `★ ${rt.rata} dari ${rt.jumlah} ulasan`
              : "Belum ada ulasan untuk pemilik ini"}
          </p>
          <ul className="mt-2 space-y-2">
            {(ulasanList ?? []).map((u) => (
              <li key={u.id} className="text-muted">
                {"★".repeat(u.bintang)}{" "}
                {satu(u.penilai as { nama: string } | { nama: string }[] | null)
                  ?.nama || "Pengguna"}
                {u.komentar && (
                  <span className="block text-ink">{u.komentar}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {b.deskripsi && (
          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed">
            {b.deskripsi}
          </p>
        )}

        <FormSewa
          barangId={b.id}
          harga={b.harga_per_hari}
          terisi={daftarTerisi}
          hariIni={hariIni}
          sudahMasuk={!!uid}
          milikSendiri={uid === b.pemilik_id}
        />
        {uid && uid !== b.pemilik_id && <FormLapor barangId={b.id} />}
        <p className="mt-2 text-center text-xs text-muted">
          Alamat lengkap tampil setelah pemilik menyetujui sewa.
        </p>
      </div>
    </div>
  );
}

export default function BarangPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<p className="text-muted">Memuat…</p>}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}
