"use client";

import { startTransition, useActionState, useState } from "react";
import { buatIklan } from "@/app/iklan/actions";
import { createClient } from "@/lib/supabase/client";
import { btn, input } from "@/lib/ui";
import PetaPilih from "@/components/PetaPilih";

type Kategori = { id: number; nama: string; emoji: string | null };

async function kecilkan(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const skala = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * skala);
  canvas.height = Math.round(bmp.height * skala);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) =>
    canvas.toBlob(
      (b) => (b ? res(b) : rej(new Error("Foto tidak bisa diproses."))),
      "image/jpeg",
      0.8,
    ),
  );
}

export default function FormIklan({ kategori }: { kategori: Kategori[] }) {
  const [pesan, aksi, pending] = useActionState(buatIklan, null);
  const [berkas, setBerkas] = useState<File[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [mengunggah, setMengunggah] = useState(false);

  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setGalat(null);
    if (!new FormData(form).get("lat"))
      return setGalat("Tandai lokasi barang di peta.");
    if (berkas.length === 0)
      return setGalat("Tambahkan minimal 1 foto barang.");

    setMengunggah(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Sesi habis. Silakan masuk lagi.");

      const paths: string[] = [];
      for (const f of berkas) {
        const blob = await kecilkan(f);
        const path = `${user.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage
          .from("foto-barang")
          .upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        paths.push(path);
      }

      const fd = new FormData(form);
      fd.set("foto", JSON.stringify(paths));
      startTransition(() => aksi(fd));
    } catch (err) {
      setGalat(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setMengunggah(false);
    }
  }

  const label = "grid gap-1.5 text-sm font-semibold";
  const sibuk = pending || mengunggah;

  return (
    <form
      onSubmit={kirim}
      className="mt-6 space-y-4 rounded-2xl border border-line bg-white p-6"
    >
      <div className={label}>
        Foto barang (maksimal 4)
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) =>
            setBerkas(Array.from(e.target.files ?? []).slice(0, 4))
          }
          className="text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-700"
        />
        {berkas.length > 0 && (
          <div className="mt-1 grid grid-cols-4 gap-2">
            {berkas.map((f) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={f.name + f.size}
                src={URL.createObjectURL(f)}
                alt=""
                className="aspect-square rounded-lg object-cover"
              />
            ))}
          </div>
        )}
      </div>
      <label className={label}>
        Nama barang
        <input name="nama" required className={input} />
      </label>
      <label className={label}>
        Kategori
        <select name="kategori_id" required defaultValue="" className={input}>
          <option value="" disabled>
            Pilih kategori
          </option>
          {kategori.map((k) => (
            <option key={k.id} value={k.id}>
              {k.emoji} {k.nama}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Harga sewa per hari (Rp)
          <input
            name="harga_per_hari"
            type="number"
            min={1000}
            required
            className={input}
          />
        </label>
        <label className={label}>
          Perkiraan nilai barang (Rp)
          <input
            name="nilai_barang"
            type="number"
            min={1000}
            max={1000000}
            required
            className={input}
          />
          <span className="text-xs font-normal text-muted">
            Maksimal Rp1.000.000 di versi 1.
          </span>
        </label>
      </div>
            <label className={label}>Area (nama kecamatan atau kawasan)
        <input name="area" placeholder="Contoh: Kawasan Timur" required className={input} />
      </label>
      <div className={label}>
        Lokasi barang di peta
        <PetaPilih />
      </div>
      <label className={label}>Alamat lengkap
        <input name="alamat" required className={input} />
        <span className="text-xs font-normal text-muted">
          Hanya tampil ke penyewa setelah kamu menyetujui sewa.
        </span>
      </label>
      <label className={label}>
        Deskripsi dan aturan sewa
        <textarea name="deskripsi" rows={4} className={input} />
      </label>
      {(galat || pesan) && (
        <p className="text-sm text-red-600">{galat ?? pesan}</p>
      )}
      <button disabled={sibuk} className={btn}>
        {mengunggah
          ? "Mengunggah foto…"
          : pending
            ? "Menyimpan…"
            : "Pasang iklan"}
      </button>
    </form>
  );
}
