import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { keluar } from "@/app/auth/actions";

export default async function Navbar() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sudahMasuk = !!data?.claims;

  return (
    <nav className="flex items-center justify-between border-b px-6 py-3">
      <Link href="/" className="text-xl font-bold text-teal-600">
        Qrent
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {sudahMasuk ? (
          <>
            <Link href="/iklan/saya">Iklan saya</Link>
            <Link href="/profil">Profil</Link>
            <form action={keluar}>
              <button>Keluar</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/masuk">Masuk</Link>
            <Link
              href="/daftar"
              className="rounded bg-teal-600 px-3 py-1.5 text-white"
            >
              Daftar
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
