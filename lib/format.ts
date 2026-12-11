export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export function satu<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}

export const fotoUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/foto-barang/${path}`;