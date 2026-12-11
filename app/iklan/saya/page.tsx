import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rupiah, satu } from "@/lib/format";
import { hapusIklan } from "@/app/iklan/actions";

async function DaftarSaya() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: iklan } = await supabase
    .from("barang")
    .select("id, nama, harga_per_hari, area, kategori(emoji)")
    .eq("pemilik_id", user.id)
    .order("dibuat_pada", { ascending: false });

  if (!iklan?.length)
    return <p className="mt-4 text-gray-500">Belum ada iklan.</p>;

  return (
    <ul className="mt-4 space-y-3">
      {iklan.map((b) => (
        <li key={b.id} className="flex items-center gap-3 rounded-xl border p-4">
          <span className="text-3xl">{satu(b.kategori)?.emoji}</span>
          <div className="flex-1">
            <p className="font-semibold">{b.nama}</p>
            <p className="text-sm text-gray-500">
              {rupiah(b.harga_per_hari)} / hari · {b.area}
            </p>
          </div>
          <form action={hapusIklan}>
            <input type="hidden" name="id" value={b.id} />
            <button className="text-sm text-red-600">Hapus</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function IklanSayaPage() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Iklan saya</h1>
        <Link href="/iklan/baru" className="rounded bg-teal-600 px-3 py-1.5 text-sm text-white">
          Pasang iklan
        </Link>
      </div>
      <Suspense fallback={<p className="mt-4">Memuat…</p>}>
        <DaftarSaya />
      </Suspense>
    </main>
  );
}