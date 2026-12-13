"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const JENIS = ["iklan_palsu", "barang_rusak", "tidak_dikembalikan", "perilaku", "lainnya"];

export async function kirimLaporan(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const barangId = Number(formData.get("barang_id"));
  const bookingRaw = formData.get("booking_id");
  const bookingId = bookingRaw ? Number(bookingRaw) : null;
  const jenis = String(formData.get("jenis") ?? "");
  const keterangan = String(formData.get("keterangan") ?? "").trim();

  if (!barangId || !JENIS.includes(jenis) || keterangan.length < 10)
    redirect("/laporan/terkirim?ok=0");

  const { error } = await supabase.from("laporan").insert({
    pelapor_id: user.id,
    barang_id: barangId,
    booking_id: bookingId,
    jenis,
    keterangan: keterangan.slice(0, 500),
  });
  redirect(`/laporan/terkirim?ok=${error ? 0 : 1}`);
}