import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fotoUrl, rupiah, satu, tgl, waktu } from "@/lib/format";
import { ubahStatus } from "./actions";
import { btn, btnGhost } from "@/lib/ui";

const LABEL: Record<string, [string, string]> = {
  diajukan: ["Menunggu pemilik", "bg-amber-100 text-amber-800"],
  disetujui: ["Disetujui", "bg-emerald-100 text-emerald-800"],
  ditolak: ["Ditolak", "bg-red-100 text-red-700"],
  dibatalkan: ["Dibatalkan", "bg-gray-100 text-gray-600"],
  kedaluwarsa: ["Kedaluwarsa", "bg-gray-100 text-gray-600"],
  disewa: ["Sedang disewa", "bg-sky-100 text-sky-800"],
  selesai: ["Selesai", "bg-brand-100 text-brand-700"],
};

type Rel<T> = T | T[] | null;
type Baris = {
  id: number;
  barang_id: number;
  penyewa_id: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  total: number;
  status: string;
  batas_respons: string;
  barang: Rel<{ id: number; nama: string; foto: string[] | null }>;
  profil: Rel<{ nama: string }>;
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

function Kartu({
  r,
  sebagaiPemilik,
  alamat,
}: {
  r: Baris;
  sebagaiPemilik: boolean;
  alamat?: string;
}) {
  const b = satu(r.barang);
  const penyewa = satu(r.profil);
  const [label, warna] = LABEL[r.status] ?? [r.status, "bg-gray-100"];
  const hari =
    Math.round(
      (Date.parse(r.tanggal_selesai) - Date.parse(r.tanggal_mulai)) / 86400000,
    ) + 1;

  return (
    <li className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-start gap-4">
        <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
          {b?.foto?.[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fotoUrl(b.foto[0])}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={`/barang/${r.barang_id}`}
            className="font-semibold hover:text-brand-600"
          >
            {b?.nama ?? "Barang"}
          </Link>
          <p className="text-sm text-muted">
            {tgl(r.tanggal_mulai)} – {tgl(r.tanggal_selesai)} · {hari} hari ·{" "}
            {rupiah(r.total)}
          </p>
          {sebagaiPemilik && (
            <p className="text-sm text-muted">
              Penyewa: {penyewa?.nama || "Tanpa nama"}
            </p>
          )}
          {r.status === "diajukan" && (
            <p className="text-xs text-muted">
              Batas respons: {waktu(r.batas_respons)} WIB
            </p>
          )}
          {!sebagaiPemilik &&
            alamat &&
            ["disetujui", "disewa", "selesai"].includes(r.status) && (
              <p className="mt-1 text-sm">📍 {alamat}</p>
            )}
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${warna}`}
        >
          {label}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={`/booking/${r.id}`} className={btnGhost}>
          Detail &amp; chat
        </Link>
        {sebagaiPemilik ? (
          <>
            {r.status === "diajukan" && (
              <>
                <Aksi id={r.id} status="disetujui" teks="Setujui" />
                <Aksi id={r.id} status="ditolak" teks="Tolak" ghost />
              </>
            )}
            {r.status === "disetujui" && (
              <Aksi id={r.id} status="disewa" teks="Barang diserahkan" />
            )}
            {r.status === "disewa" && (
              <Aksi id={r.id} status="selesai" teks="Barang kembali" />
            )}
          </>
        ) : (
          (r.status === "diajukan" || r.status === "disetujui") && (
            <Aksi id={r.id} status="dibatalkan" teks="Batalkan sewa" ghost />
          )
        )}
      </div>
    </li>
  );
}

async function Isi({
  searchParams,
}: {
  searchParams: Promise<{ galat?: string }>;
}) {
  const { galat } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  await supabase.rpc("kedaluwarsakan_booking");

  const { data } = await supabase
    .from("booking")
    .select(
      "id, barang_id, penyewa_id, tanggal_mulai, tanggal_selesai, total, status, batas_respons, barang(id, nama, foto), profil(nama)",
    )
    .order("dibuat_pada", { ascending: false });
  const baris = (data ?? []) as Baris[];

  const ids = [...new Set(baris.map((r) => r.barang_id))];
  const { data: al } = ids.length
    ? await supabase
        .from("alamat_barang")
        .select("barang_id, alamat")
        .in("barang_id", ids)
    : { data: [] };
  const alamat = new Map(
    ((al ?? []) as { barang_id: number; alamat: string }[]).map((a) => [
      a.barang_id,
      a.alamat,
    ]),
  );

  const sewaSaya = baris.filter((r) => r.penyewa_id === user.id);
  const masuk = baris.filter((r) => r.penyewa_id !== user.id);

  return (
    <div className="space-y-10">
      {galat && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{galat}</p>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold">Permintaan masuk</h2>
        {masuk.length ? (
          <ul className="space-y-3">
            {masuk.map((r) => (
              <Kartu key={r.id} r={r} sebagaiPemilik />
            ))}
          </ul>
        ) : (
          <p className="text-muted">
            Belum ada permintaan sewa untuk barangmu.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Sewa saya</h2>
        {sewaSaya.length ? (
          <ul className="space-y-3">
            {sewaSaya.map((r) => (
              <Kartu
                key={r.id}
                r={r}
                sebagaiPemilik={false}
                alamat={alamat.get(r.barang_id)}
              />
            ))}
          </ul>
        ) : (
          <p className="text-muted">Kamu belum menyewa apa pun.</p>
        )}
      </section>
    </div>
  );
}

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ galat?: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Booking</h1>
      <Suspense fallback={<p className="text-muted">Memuat…</p>}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
