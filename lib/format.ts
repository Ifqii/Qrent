export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export function satu<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}

export const fotoUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/foto-barang/${path}`;

export const tgl = (k: string) =>
  new Date(k + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });

export const waktu = (ts: string) =>
  new Date(ts).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta", day: "numeric", month: "short",
    hour: "2-digit", minute: "2-digit",
  });