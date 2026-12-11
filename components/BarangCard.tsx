import Link from "next/link";
import { fotoUrl, rupiah, satu } from "@/lib/format";

type Rel<T> = T | T[] | null;
export type BarangItem = {
  id: number;
  nama: string;
  harga_per_hari: number;
  area: string;
  foto: string[] | null;
  kategori: Rel<{ emoji: string | null; nama: string }>;
  profil: Rel<{ nama: string }>;
};

export default function BarangCard({ b }: { b: BarangItem }) {
  const kat = satu(b.kategori);
  const pemilik = satu(b.profil);
  const foto = b.foto?.[0];

  return (
    <Link
      href={`/barang/${b.id}`}
      className="group overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] bg-brand-50">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fotoUrl(foto)} alt={b.nama} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            {kat?.emoji ?? "📦"}
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs font-medium text-muted">
          {kat?.emoji} {kat?.nama} · {b.area}
        </p>
        <h2 className="mt-1 line-clamp-1 font-semibold group-hover:text-brand-600">{b.nama}</h2>
        <p className="mt-0.5 text-xs text-muted">Oleh {pemilik?.nama || "Tanpa nama"}</p>
        <p className="mt-3 text-lg font-bold text-brand-700">
          {rupiah(b.harga_per_hari)}
          <span className="text-sm font-normal text-muted"> / hari</span>
        </p>
      </div>
    </Link>
  );
}