import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import FormIklan from "@/components/FormIklan";

async function Isi() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("kategori")
    .select("id, nama, emoji")
    .order("id");
  return <FormIklan kategori={data ?? []} />;
}

export default function IklanBaruPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold">Pasang iklan baru</h1>
      <Suspense fallback={<p className="mt-6">Memuat formulir…</p>}>
        <Isi />
      </Suspense>
    </main>
  );
}
