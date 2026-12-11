import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fotoUrl, rupiah, satu } from "@/lib/format";
import { hapusIklan } from "@/app/iklan/actions";
import { btn } from "@/lib/ui";

async function DaftarSaya() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: iklan } = await supabase
    .from("barang")
    .select("id, nama, harga_per_hari, area, foto, kategori(emoji)")
    .eq("pemilik_id", user.id)
    .order("dibuat_pada", { ascending: false });

  if (!iklan?.length)
    return <p className="mt-6 text-muted">Belum ada iklan.</p>;

  return (
    <ul className="mt-6 space-y-3">
      {iklan.map((b) => (
        <li key={b.id} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3">
          <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
            {b.foto?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fotoUrl(b.foto[0])} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-2xl">
                {satu(b.kategori)?.emoji}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/barang/${b.id}`} className="font-semibold hover:text-brand-600">{b.nama}</Link>
            <p className="text-sm text-muted">{rupiah(b.harga_per_hari)} / hari · {b.area}</p>
          </div>
          <form action={hapusIklan}>
            <input type="hidden" name="id" value={b.id} />
            <button className="px-2 py-1 text-sm font-medium text-red-600 hover:underline">Hapus</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function IklanSayaPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Iklan saya</h1>
        <Link href="/iklan/baru" className={btn}>Pasang iklan</Link>
      </div>
      <Suspense fallback={<p className="mt-6 text-muted">Memuat…</p>}>
        <DaftarSaya />
      </Suspense>
    </main>
  );
}