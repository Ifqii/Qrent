"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const NILAI_MAKS = 1_000_000;

export async function buatIklan(_: string | null, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const nama = String(formData.get("nama") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const kategoriId = Number(formData.get("kategori_id"));
  const harga = Number(formData.get("harga_per_hari"));
  const nilai = Number(formData.get("nilai_barang"));
  const area = String(formData.get("area") ?? "").trim();

  let foto: unknown = [];
  try {
    foto = JSON.parse(String(formData.get("foto") ?? "[]"));
  } catch {}

  if (nama.length < 3) return "Nama barang minimal 3 karakter.";
  if (!kategoriId) return "Pilih kategori.";
  if (!Number.isInteger(harga) || harga < 1000)
    return "Harga sewa minimal Rp1.000 per hari.";
  if (!Number.isInteger(nilai) || nilai < 1000)
    return "Isi perkiraan nilai barang.";
  if (nilai > NILAI_MAKS)
    return "Barang bernilai di atas Rp1.000.000 belum bisa diiklankan di versi 1.";
  if (!area) return "Isi area lokasi barang.";
  if (
    !Array.isArray(foto) ||
    foto.length < 1 ||
    foto.length > 4 ||
    !foto.every(
      (p) => typeof p === "string" && p.startsWith(`${user.id}/`) && !p.includes("..")
    )
  )
    return "Foto tidak valid. Unggah ulang fotonya.";

  const { error } = await supabase.from("barang").insert({
    pemilik_id: user.id,
    kategori_id: kategoriId,
    nama,
    deskripsi,
    harga_per_hari: harga,
    nilai_barang: nilai,
    area,
    foto,
  });
  if (error) return "Gagal menyimpan iklan. Coba lagi.";

  revalidatePath("/");
  redirect("/iklan/saya");
}

export async function hapusIklan(formData: FormData) {
  const supabase = await createClient();
  const { data: dihapus } = await supabase
    .from("barang")
    .delete()
    .eq("id", Number(formData.get("id")))
    .select("foto");

  const foto = dihapus?.[0]?.foto as string[] | undefined;
  if (foto?.length) await supabase.storage.from("foto-barang").remove(foto);

  revalidatePath("/iklan/saya");
  revalidatePath("/");
}