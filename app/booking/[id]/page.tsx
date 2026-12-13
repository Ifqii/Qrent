import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rupiah, satu, tgl } from "@/lib/format";
import { kirimUlasan, ubahStatus } from "../actions";
import ChatBox, { type Pesan } from "@/components/ChatBox";
import UnggahKondisi from "@/components/UnggahKondisi";
import { btn, btnGhost, input } from "@/lib/ui";
import FormLapor from "@/components/FormLapor";

type Rel<T> = T | T[] | null;

const LABEL: Record<string, [string, string]> = {
  diajukan: ["Menunggu pemilik", "bg-amber-100 text-amber-800"],
  disetujui: ["Disetujui", "bg-emerald-100 text-emerald-800"],
  ditolak: ["Ditolak", "bg-red-100 text-red-700"],
  dibatalkan: ["Dibatalkan", "bg-gray-100 text-gray-600"],
  kedaluwarsa: ["Kedaluwarsa", "bg-gray-100 text-gray-600"],
  disewa: ["Sedang disewa", "bg-sky-100 text-sky-800"],
  selesai: ["Selesai", "bg-brand-100 text-brand-700"],
};

function Aksi({
  id,
  status,
  teks,
  ghost,
}: {
  id: number;
  status: string;
  teks: string;
  ghost?: boolean;
}) {
  return (
    <form action={ubahStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className={ghost ? btnGhost : btn}>{teks}</button>
    </form>
  );
}

async function Isi({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ galat?: string }>;
}) {
  const { id } = await params;
  const { galat } = await searchParams;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: k } = await supabase
    .from("booking")
    .select(
      "id, barang_id, penyewa_id, tanggal_mulai, tanggal_selesai, total, status, barang(id, nama, pemilik_id), profil(nama)",
    )
    .eq("id", num)
    .maybeSingle();
  if (!k) notFound();

  const barang = satu(
    k.barang as Rel<{ id: number; nama: string; pemilik_id: string }>,
  );
  const penyewa = satu(k.profil as Rel<{ nama: string }>);
  if (!barang) notFound();
  const sayaPemilik = barang.pemilik_id === user.id;

  const [
    { data: pemilikProfil },
    { data: pesan },
    { data: foto },
    { data: ulasan },
    { data: alamat },
  ] = await Promise.all([
    supabase
      .from("profil")
      .select("nama")
      .eq("id", barang.pemilik_id)
      .maybeSingle(),
    supabase
      .from("pesan")
      .select("id, pengirim_id, isi, dibuat_pada")
      .eq("booking_id", num)
      .order("dibuat_pada")
      .limit(200),
    supabase
      .from("foto_kondisi")
      .select("id, tahap, path")
      .eq("booking_id", num)
      .order("dibuat_pada"),
    supabase
      .from("ulasan")
      .select("bintang, komentar")
      .eq("penilai_id", user.id)
      .eq("barang_id", k.barang_id)
      .maybeSingle(),
    supabase
      .from("alamat_barang")
      .select("alamat")
      .eq("barang_id", k.barang_id)
      .maybeSingle(),
  ]);

  const daftarFoto = (foto ?? []) as {
    id: number;
    tahap: string;
    path: string;
  }[];
  const { data: ttd } = daftarFoto.length
    ? await supabase.storage.from("foto-kondisi").createSignedUrls(
        daftarFoto.map((f) => f.path),
        3600,
      )
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const tautan = new Map<string, string>();
  for (const t of ttd ?? []) {
    if (t.path && t.signedUrl) tautan.set(t.path, t.signedUrl);
  }

  const lawan = sayaPemilik
    ? penyewa?.nama || "penyewa"
    : pemilikProfil?.nama || "pemilik";
  const [label, warna] = LABEL[k.status] ?? [k.status, "bg-gray-100"];
  const adaAlamat =
    !sayaPemilik &&
    alamat &&
    ["disetujui", "disewa", "selesai"].includes(k.status);

  const tahapList = [
    {
      kode: "serah_terima" as const,
      judul: "Saat serah terima",
      boleh: ["disetujui", "disewa"].includes(k.status),
    },
    {
      kode: "pengembalian" as const,
      judul: "Saat pengembalian",
      boleh: ["disewa", "selesai"].includes(k.status),
    },
  ];

  return (
    <div className="space-y-8">
      {galat && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{galat}</p>
      )}

      <section className="rounded-2xl border border-line bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              href={`/barang/${barang.id}`}
              className="text-lg font-bold hover:text-brand-600"
            >
              {barang.nama}
            </Link>
            <p className="text-sm text-muted">
              {tgl(k.tanggal_mulai)} – {tgl(k.tanggal_selesai)} ·{" "}
              {rupiah(k.total)}
            </p>
            <p className="text-sm text-muted">
              {sayaPemilik ? "Penyewa" : "Pemilik"}: {lawan}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${warna}`}
          >
            {label}
          </span>
        </div>
        {adaAlamat && (
          <p className="mt-3 rounded-xl bg-brand-50 p-3 text-sm">
            📍 {alamat.alamat}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {sayaPemilik ? (
            <>
              {k.status === "diajukan" && (
                <>
                  <Aksi id={k.id} status="disetujui" teks="Setujui" />
                  <Aksi id={k.id} status="ditolak" teks="Tolak" ghost />
                </>
              )}
              {k.status === "disetujui" && (
                <Aksi id={k.id} status="disewa" teks="Barang diserahkan" />
              )}
              {k.status === "disewa" && (
                <Aksi id={k.id} status="selesai" teks="Barang kembali" />
              )}
            </>
          ) : (
            (k.status === "diajukan" || k.status === "disetujui") && (
              <Aksi id={k.id} status="dibatalkan" teks="Batalkan sewa" ghost />
            )
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-bold">Foto kondisi barang</h2>
        <p className="mb-3 text-sm text-muted">
          Bukti kondisi barang jika nanti ada perbedaan pendapat.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {tahapList.map((t) => {
            const fotoTahap = daftarFoto.filter((f) => f.tahap === t.kode);
            return (
              <div
                key={t.kode}
                className="rounded-2xl border border-line bg-white p-4"
              >
                <h3 className="text-sm font-semibold">{t.judul}</h3>
                {fotoTahap.length ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {fotoTahap.map((f) => {
                      const src = tautan.get(f.path);
                      if (!src) return null;
                      return (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={f.id}
                          src={src}
                          alt=""
                          className="aspect-square rounded-lg object-cover"
                        />
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-muted">Belum ada foto.</p>
                )}
                {t.boleh && (
                  <UnggahKondisi
                    bookingId={k.id}
                    tahap={t.kode}
                    userId={user.id}
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Chat dengan {lawan}</h2>
        <ChatBox
          bookingId={k.id}
          saya={user.id}
          lawan={lawan}
          awal={(pesan ?? []) as Pesan[]}
        />
      </section>

      {!sayaPemilik && k.status === "selesai" && (
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold">Ulasan</h2>
          {ulasan ? (
            <p className="mt-2 text-sm">
              Ulasanmu: {"★".repeat(ulasan.bintang)}{" "}
              {ulasan.komentar && `· ${ulasan.komentar}`}
            </p>
          ) : (
            <form action={kirimUlasan} className="mt-3 space-y-3">
              <input type="hidden" name="booking_id" value={k.id} />
              <div className="flex flex-wrap gap-4 text-sm">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="flex items-center gap-1">
                    <input
                      type="radio"
                      name="bintang"
                      value={n}
                      defaultChecked={n === 5}
                    />
                    ★{n}
                  </label>
                ))}
              </div>
              <textarea
                name="komentar"
                rows={3}
                placeholder="Ceritakan pengalamanmu (opsional)"
                className={input}
              />
              <button className={btn}>Kirim ulasan</button>
            </form>
          )}
        </section>
      )}
      <FormLapor barangId={barang.id} bookingId={k.id} />
    </div>
  );
}

export default function DetailBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ galat?: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/booking" className="text-sm text-muted hover:text-brand-600">
        ← Semua booking
      </Link>
      <div className="mt-4">
        <Suspense fallback={<p className="text-muted">Memuat…</p>}>
          <Isi params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
