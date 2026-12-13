import Link from "next/link";
import { fotoUrl, rupiah } from "@/lib/format";

export type BarangItem = {
  id: number;
  nama: string;
  harga_per_hari: number;
  area: string;
  foto: string[] | null;
  lat: number | null;
  lng: number | null;
  kategori_nama: string;
  kategori_emoji: string | null;
  pemilik_nama: string;
  jarak_km: number | null;
  rating_pemilik: number | null;
  jumlah_ulasan: number | null;
};

export default function BarangCard({ b }: { b: BarangItem }) {
  const foto = b.foto?.[0];
  return (
    <Link
      href={`/barang/${b.id}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] bg-brand-50">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fotoUrl(foto)}
            alt={b.nama}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            {b.kategori_emoji ?? "📦"}
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs font-medium text-muted">
          {b.kategori_emoji} {b.kategori_nama} · {b.area}
          {b.jarak_km != null && ` · ${b.jarak_km.toFixed(1)} km`}
        </p>
        <h2 className="mt-1 line-clamp-1 font-semibold group-hover:text-brand-600">
          {b.nama}
        </h2>
                <p className="mt-0.5 text-xs text-muted">
          Oleh {b.pemilik_nama || "Tanpa nama"}
          {b.rating_pemilik != null
            ? ` · ★ ${Number(b.rating_pemilik).toFixed(1)} (${b.jumlah_ulasan})`
            : " · belum ada ulasan"}
        </p>
        <p className="mt-3 text-lg font-bold text-brand-700">
          {rupiah(b.harga_per_hari)}
          <span className="text-sm font-normal text-muted"> / hari</span>
        </p>
      </div>
    </Link>
  );
}
