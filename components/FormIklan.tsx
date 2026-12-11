"use client";

import { useActionState } from "react";
import { buatIklan } from "@/app/iklan/actions";

type Kategori = { id: number; nama: string; emoji: string | null };

export default function FormIklan({ kategori }: { kategori: Kategori[] }) {
  const [pesan, aksi, pending] = useActionState(buatIklan, null);
  const input = "w-full rounded border p-2";

  return (
    <form action={aksi} className="mt-6 space-y-3">
      <input name="nama" placeholder="Nama barang" required className={input} />
      <select name="kategori_id" required defaultValue="" className={input}>
        <option value="" disabled>Pilih kategori</option>
        {kategori.map((k) => (
          <option key={k.id} value={k.id}>{k.emoji} {k.nama}</option>
        ))}
      </select>
      <input name="harga_per_hari" type="number" min={1000} placeholder="Harga sewa per hari (Rp)" required className={input} />
      <input name="nilai_barang" type="number" min={1000} max={1000000} placeholder="Perkiraan nilai barang (maks Rp1.000.000)" required className={input} />
      <input name="area" placeholder="Area lokasi (contoh: nama kecamatan)" required className={input} />
      <textarea name="deskripsi" rows={3} placeholder="Deskripsi dan aturan sewa" className={input} />
      {pesan && <p className="text-sm text-red-600">{pesan}</p>}
      <button disabled={pending} className="rounded bg-teal-600 px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Menyimpan…" : "Pasang iklan"}
      </button>
    </form>
  );
}