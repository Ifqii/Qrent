"use client";

import { btn } from "@/lib/ui";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-6xl">⚠️</p>
      <h1 className="mt-4 text-2xl font-bold">Terjadi kesalahan</h1>
      <p className="mt-2 text-muted">Coba muat ulang. Kalau masih terjadi, kabari kami.</p>
      <button onClick={reset} className={`${btn} mt-6`}>Coba lagi</button>
    </main>
  );
}