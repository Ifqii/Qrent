"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function masuk(_: string | null, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return "Email atau kata sandi salah.";
  redirect("/");
}

export async function daftar(_: string | null, formData: FormData) {
  const nama = String(formData.get("nama") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (nama.length < 2) return "Isi nama minimal 2 karakter.";
  if (password.length < 8) return "Kata sandi minimal 8 karakter.";

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: String(formData.get("email") ?? ""),
    password,
    options: { data: { nama }, emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return error.message;
  return "Berhasil. Cek emailmu dan klik tautan konfirmasi.";
}

export async function keluar() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}