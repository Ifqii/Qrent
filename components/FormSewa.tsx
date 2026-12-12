"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ajukanSewa } from "@/app/booking/actions";
import { rupiah } from "@/lib/format";
import { btn, input } from "@/lib/ui";

export default function FormSewa({
  barangId, harga, terisi, hariIni, sudahMasuk, milikSendiri,
}: {
  barangId: number;
  harga: number;
  terisi: string[];
  hariIni: string;
  sudahMasuk: boolean;
  milikSendiri: boolean;
}) {
  const [pesan, aksi, pending] = useActionState(ajukanSewa, null);
  const [mulai, setMulai] = useState("");
  const [selesai, setSelesai] = useState("");

  const hari =
    mulai && selesai && selesai >= mulai
      ? Math.round((Date.parse(selesai) - Date.parse(mulai)) / 86400000) + 1
      : 0;

  if (milikSendiri)
    return <p className="mt-6 rounded-xl bg-brand-50 p-3 text-sm text-brand-700">Ini iklanmu sendiri.</p>;

  if (!sudahMasuk)
    return (
      <Link href="/masuk" className={`${btn} mt-6 w-full`}>
        Masuk untuk menyewa
      </Link>
    );

  return (
    <form action={aksi} className="mt-6 space-y-3 rounded-2xl border border-line bg-white p-4">
      <input type="hidden" name="barang_id" value={barangId} />
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          Mulai
          <input
            type="date" name="mulai" required min={hariIni} value={mulai}
            onChange={(e) => setMulai(e.target.value)} className={input}
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Selesai
          <input
            type="date" name="selesai" required min={mulai || hariIni} value={selesai}
            onChange={(e) => setSelesai(e.target.value)} className={input}
          />
        </label>
      </div>
      {terisi.length > 0 && (
        <p className="text-xs text-muted">Sudah terisi: {terisi.join(", ")}</p>
      )}
      <div className="rounded-xl bg-brand-50 p-3 text-sm">
        {hari > 0 ? (
          <>
            {hari} hari × {rupiah(harga)} = <b>{rupiah(hari * harga)}</b>
          </>
        ) : (
          "Pilih tanggal untuk melihat total."
        )}
      </div>
      {pesan && <p className="text-sm text-red-600">{pesan}</p>}
      <button disabled={pending || hari === 0} className={`${btn} w-full`}>
        {pending ? "Mengirim…" : "Ajukan sewa"}
      </button>
      <p className="text-center text-xs text-muted">
        Pemilik merespons maksimal 24 jam. Bayar langsung saat serah terima.
      </p>
    </form>
  );
}