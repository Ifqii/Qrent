"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { kecilkan } from "@/lib/gambar";
import { btnGhost } from "@/lib/ui";

export default function UnggahKondisi({
  bookingId, tahap, userId,
}: {
  bookingId: number;
  tahap: "serah_terima" | "pengembalian";
  userId: string;
}) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const berkas = Array.from(e.target.files ?? []).slice(0, 3);
    e.target.value = "";
    if (!berkas.length) return;
    setSibuk(true);
    setGalat(null);
    try {
      const supabase = createClient();
      for (const f of berkas) {
        const blob = await kecilkan(f);
        const path = `${bookingId}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage
          .from("foto-kondisi")
          .upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        const { error: e2 } = await supabase
          .from("foto_kondisi")
          .insert({ booking_id: bookingId, tahap, path, diunggah_oleh: userId });
        if (e2) throw e2;
      }
      router.refresh();
    } catch (err) {
      setGalat((err as { message?: string }).message ?? "Gagal mengunggah foto.");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <div className="mt-3">
      <label className={`${btnGhost} cursor-pointer`}>
        {sibuk ? "Mengunggah…" : "+ Tambah foto"}
        <input type="file" accept="image/*" multiple hidden disabled={sibuk} onChange={pilih} />
      </label>
      {galat && <p className="mt-1 text-xs text-red-600">{galat}</p>}
    </div>
  );
}