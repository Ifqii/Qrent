import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { simpanProfil } from "./actions";

async function IsiProfil() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: profil } = await supabase
    .from("profil")
    .select("nama, area")
    .eq("id", user.id)
    .single();

  const input = "w-full rounded border p-2";
  return (
    <form action={simpanProfil} className="mt-6 space-y-3">
      <p className="text-sm text-gray-500">{user.email}</p>
      <input name="nama" defaultValue={profil?.nama ?? ""} placeholder="Nama" required className={input} />
      <input name="area" defaultValue={profil?.area ?? ""} placeholder="Area (contoh: nama kecamatan)" className={input} />
      <button className="rounded bg-teal-600 px-4 py-2 text-white">Simpan</button>
    </form>
  );
}

export default function ProfilPage() {
  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-bold">Profil</h1>
      <Suspense fallback={<p className="mt-6">Memuat…</p>}>
        <IsiProfil />
      </Suspense>
    </main>
  );
}