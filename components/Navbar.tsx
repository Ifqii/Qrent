import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { keluar } from "@/app/auth/actions";
import { btn, btnGhost } from "@/lib/ui";

export default async function Navbar() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sudahMasuk = !!data?.claims;
  const { data: admin } = sudahMasuk
    ? await supabase.rpc("adalah_admin")
    : { data: false };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/85 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="text-xl font-extrabold tracking-tight text-brand-600"
        >
          Qrent
        </Link>
        <div className="flex items-center gap-2 text-sm font-medium">
          {sudahMasuk ? (
            <>
              <Link
                href="/iklan/saya"
                className="hidden px-3 py-2 hover:text-brand-600 sm:block"
              >
                Iklan saya
              </Link>
              <Link href="/booking" className="px-3 py-2 hover:text-brand-600">
                Booking
              </Link>
              {admin && (
                <Link href="/admin" className="px-3 py-2 hover:text-brand-600">
                  Admin
                </Link>
              )}
              <Link href="/profil" className="px-3 py-2 hover:text-brand-600">
                Profil
              </Link>
              <Link href="/iklan/baru" className={btn}>
                Pasang iklan
              </Link>
              <form action={keluar}>
                <button className={btnGhost}>Keluar</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/masuk" className="px-3 py-2 hover:text-brand-600">
                Masuk
              </Link>
              <Link href="/daftar" className={btn}>
                Daftar
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
