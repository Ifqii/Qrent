import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { satu, waktu } from "@/lib/format";
import { tindaklanjuti } from "./actions";
import { btn, btnGhost, input } from "@/lib/ui";

const JENIS: Record<string, string> = {
  iklan_palsu: "Iklan palsu",
  barang_rusak: "Barang rusak",
  tidak_dikembalikan: "Barang tidak dikembalikan",
  perilaku: "Perilaku tidak pantas",
  lainnya: "Lainnya",
};

type Rel<T> = T | T[] | null;
type Laporan = {
  id: number; barang_id: number; jenis: string; keterangan: string; status: string;
  catatan_admin: string | null; dibuat_pada: string;
  barang: Rel<{ id: number; nama: string; aktif: boolean }>;
  pelapor: Rel<{ nama: string }>;
};

async function Isi() {
  const supabase = await createClient();
  const { data: admin } = await supabase.rpc("adalah_admin");
  if (!admin) notFound();

  const [pengguna, iklan, baru, daftar] = await Promise.all([
    supabase.from("profil").select("id", { count: "exact", head: true }),
    supabase.from("barang").select("id", { count: "exact", head: true }).eq("aktif", true),
    supabase.from("laporan").select("id", { count: "exact", head: true }).eq("status", "baru"),
    supabase
      .from("laporan")
      .select("id, barang_id, jenis, keterangan, status, catatan_admin, dibuat_pada, barang(id, nama, aktif), pelapor:profil!pelapor_id(nama)")
      .order("dibuat_pada", { ascending: false })
      .limit(50),
  ]);

  const semua = (daftar.data ?? []) as Laporan[];
  const statistik = [
    ["Pengguna", pengguna.count ?? 0],
    ["Iklan aktif", iklan.count ?? 0],
    ["Laporan baru", baru.count ?? 0],
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-3">
        {statistik.map(([label, nilai]) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-4 text-center">
            <p className="text-2xl font-extrabold text-brand-700">{nilai}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">Laporan</h2>
        {semua.length === 0 && <p className="text-muted">Belum ada laporan.</p>}
        <ul className="space-y-3">
          {semua.map((l) => {
            const b = satu(l.barang);
            return (
              <li key={l.id} className="rounded-2xl border border-line bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {JENIS[l.jenis] ?? l.jenis} ·{" "}
                      <Link href={`/barang/${l.barang_id}`} className="text-brand-700 hover:underline">
                        {b?.nama ?? "Iklan"}
                      </Link>
                    </p>
                    <p className="text-xs text-muted">
                      Oleh {satu(l.pelapor)?.nama || "Pengguna"} · {waktu(l.dibuat_pada)} WIB
                    </p>
                  </div>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">{l.status}</span>
                </div>
                <p className="mt-2">{l.keterangan}</p>
                {l.catatan_admin && <p className="mt-1 text-xs text-muted">Catatan admin: {l.catatan_admin}</p>}
                {b && !b.aktif && <p className="mt-2 text-xs font-semibold text-red-600">Iklan sedang nonaktif</p>}

                <form action={tindaklanjuti} className="mt-3 space-y-2">
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="barang_id" value={l.barang_id} />
                  {l.status === "baru" && (
                    <input name="catatan" placeholder="Catatan admin (opsional)" className={input} />
                  )}
                  <div className="flex flex-wrap gap-2">
                    {l.status === "baru" && (
                      <>
                        <button name="aksi" value="nonaktifkan" className={btn}>Nonaktifkan iklan</button>
                        <button name="aksi" value="tolak" className={btnGhost}>Tolak laporan</button>
                      </>
                    )}
                    {b && !b.aktif && (
                      <button name="aksi" value="aktifkan" className={btnGhost}>Aktifkan kembali iklan</button>
                    )}
                  </div>
                </form>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Panel admin</h1>
      <Suspense fallback={<p className="text-muted">Memuat…</p>}>
        <Isi />
      </Suspense>
    </main>
  );
}