"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function simpanProfil(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("profil")
    .update({
      nama: String(formData.get("nama") ?? "").trim().slice(0, 60),
      area: String(formData.get("area") ?? "").trim().slice(0, 60),
    })
    .eq("id", user.id);

  revalidatePath("/profil");
}