"use client";

import Link from "next/link";
import { useActionState } from "react";
import { masuk, daftar } from "@/app/auth/actions";

export default function FormAuth({ mode }: { mode: "masuk" | "daftar" }) {
  const isDaftar = mode === "daftar";
  const [pesan, aksi, pending] = useActionState(isDaftar ? daftar : masuk, null);
  const input = "w-full rounded border p-2";

  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-bold">
        {isDaftar ? "Daftar akun Qrent" : "Masuk ke Qrent"}
      </h1>
      <form action={aksi} className="mt-6 space-y-3">
        {isDaftar && (
          <input name="nama" placeholder="Nama" required className={input} />
        )}
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Kata sandi" required className={input} />
        {pesan && <p className="text-sm">{pesan}</p>}
        <button
          disabled={pending}
          className="w-full rounded bg-teal-600 p-2 text-white disabled:opacity-50"
        >
          {pending ? "Memproses…" : isDaftar ? "Daftar" : "Masuk"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        {isDaftar ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link href={isDaftar ? "/masuk" : "/daftar"} className="underline">
          {isDaftar ? "Masuk" : "Daftar"}
        </Link>
      </p>
    </main>
  );
}