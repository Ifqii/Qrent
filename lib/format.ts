export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
export function satu<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}