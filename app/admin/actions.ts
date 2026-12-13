"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function tindaklanjuti(formData: FormData) {
  const supabase = await createClient();
  const { data: admin } = await supabase.rpc("adalah_admin");
  if (!admin) redirect("/");

  const id = Number(formData.get("id"));
  const barangId = Number(formData.get("barang_id"));
  const aksi = String(formData.get("aksi") ?? "");
  const catatan = String(formData.get("catatan") ?? "").trim().slice(0, 300) || null;

  if (aksi === "nonaktifkan") {
    await supabase.from("barang").update({ aktif: false }).eq("id", barangId);
    await supabase.from("laporan").update({ status: "ditindak", catatan_admin: catatan }).eq("id", id);
  } else if (aksi === "tolak") {
    await supabase.from("laporan").update({ status: "ditolak", catatan_admin: catatan }).eq("id", id);
  } else if (aksi === "aktifkan") {
    await supabase.from("barang").update({ aktif: true }).eq("id", barangId);
  }

  revalidatePath("/admin");
  revalidatePath("/");
}