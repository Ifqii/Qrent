"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const tglOk = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

function pesanDb(e: { code?: string; message: string }) {
  if (e.code === "23P01") return "Tanggal itu sudah terisi booking lain yang disetujui.";
  if (e.code === "P0001") return e.message;
  return "Terjadi kesalahan. Coba lagi.";
}

export async function ajukanSewa(_: string | null, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const barangId = Number(formData.get("barang_id"));
  const mulai = String(formData.get("mulai") ?? "");
  const selesai = String(formData.get("selesai") ?? "");
  if (!barangId || !tglOk(mulai) || !tglOk(selesai)) return "Pilih tanggal mulai dan selesai.";
  if (selesai < mulai) return "Tanggal selesai tidak boleh sebelum tanggal mulai.";

  const { data: terisi } = await supabase.rpc("tanggal_terisi", { p_barang: barangId });
  const bentrok = ((terisi ?? []) as { mulai: string; selesai: string }[]).some(
    (r) => !(selesai < r.mulai || mulai > r.selesai)
  );
  if (bentrok) return "Tanggal itu sudah terisi. Pilih tanggal lain.";

  // Harga, total, dan status ditentukan database
  const { error } = await supabase.from("booking").insert({
    barang_id: barangId,
    penyewa_id: user.id,
    tanggal_mulai: mulai,
    tanggal_selesai: selesai,
  });
  if (error) return pesanDb(error);

  revalidatePath("/booking");
  redirect("/booking");
}

export async function ubahStatus(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("ubah_status_booking", {
    p_id: Number(formData.get("id")),
    p_status: String(formData.get("status")),
  });
  revalidatePath("/booking");
  if (error) redirect(`/booking?galat=${encodeURIComponent(pesanDb(error))}`);
  redirect("/booking");
}