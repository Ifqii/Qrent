"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { btn, btnGhost, input } from "@/lib/ui";

type Kat = { id: number; nama: string; emoji: string | null };
type Nilai = { q: string; kat: string; km: string; lat: string; lng: string };

export default function FilterBar({ kategori, awal }: { kategori: Kat[]; awal: Nilai }) {
  const router = useRouter();
  const [f, setF] = useState<Nilai>(awal);
  const [info, setInfo] = useState<string | null>(null);

  function terapkan(n: Nilai) {
    const p = new URLSearchParams();
    if (n.q) p.set("q", n.q);
    if (n.kat) p.set("kat", n.kat);
    if (n.lat && n.lng) {
      p.set("lat", n.lat);
      p.set("lng", n.lng);
      p.set("km", n.km || "5");
    }
    router.push(`/?${p.toString()}#iklan`);
  }

  function lokasiku() {
    if (!navigator.geolocation) return setInfo("Browser tidak mendukung lokasi.");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const n = {
          ...f,
          lat: pos.coords.latitude.toFixed(4),
          lng: pos.coords.longitude.toFixed(4),
          km: f.km || "5",
        };
        setF(n);
        setInfo(null);
        terapkan(n);
      },
      () => setInfo("Izin lokasi ditolak. Aktifkan izin lokasi di browser.")
    );
  }

  const adaLokasi = !!(f.lat && f.lng);

  return (
    <div>
      <form
        onSubmit={(e) => { e.preventDefault(); terapkan(f); }}
        className="flex flex-wrap gap-2"
      >
        <input
          value={f.q}
          onChange={(e) => setF({ ...f, q: e.target.value })}
          placeholder="Cari barang…"
          aria-label="Cari barang"
          className={`${input} min-w-48 flex-1`}
        />
        <select
          value={f.kat}
          onChange={(e) => setF({ ...f, kat: e.target.value })}
          aria-label="Kategori"
          className={`${input} w-auto`}
        >
          <option value="">Semua kategori</option>
          {kategori.map((k) => (
            <option key={k.id} value={k.id}>{k.emoji} {k.nama}</option>
          ))}
        </select>
        {adaLokasi && (
          <select
            value={f.km}
            onChange={(e) => setF({ ...f, km: e.target.value })}
            aria-label="Radius"
            className={`${input} w-auto`}
          >
            {[1, 3, 5, 10, 20].map((k) => (
              <option key={k} value={k}>Radius {k} km</option>
            ))}
          </select>
        )}
        <button className={btn}>Cari</button>
        {adaLokasi ? (
          <button
            type="button"
            className={btnGhost}
            onClick={() => { const n = { ...f, lat: "", lng: "" }; setF(n); terapkan(n); }}
          >
            Hapus lokasi
          </button>
        ) : (
          <button type="button" className={btnGhost} onClick={lokasiku}>📍 Lokasiku</button>
        )}
      </form>
      {info && <p className="mt-2 text-sm text-red-600">{info}</p>}
    </div>
  );
}