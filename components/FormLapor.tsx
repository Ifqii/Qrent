import { kirimLaporan } from "@/app/laporan/actions";
import { btn, input } from "@/lib/ui";

export default function FormLapor({ barangId, bookingId }: { barangId: number; bookingId?: number }) {
  return (
    <details className="mt-6 rounded-xl border border-line bg-white p-3 text-sm">
      <summary className="cursor-pointer font-medium text-muted">🚩 Laporkan masalah</summary>
      <form action={kirimLaporan} className="mt-3 space-y-3">
        <input type="hidden" name="barang_id" value={barangId} />
        {bookingId && <input type="hidden" name="booking_id" value={bookingId} />}
        <select name="jenis" required defaultValue="" className={input}>
          <option value="" disabled>Pilih jenis masalah</option>
          <option value="iklan_palsu">Iklan palsu atau menyesatkan</option>
          <option value="barang_rusak">Barang rusak</option>
          <option value="tidak_dikembalikan">Barang tidak dikembalikan</option>
          <option value="perilaku">Perilaku tidak pantas</option>
          <option value="lainnya">Lainnya</option>
        </select>
        <textarea
          name="keterangan" required minLength={10} maxLength={500} rows={3}
          placeholder="Jelaskan masalahnya (minimal 10 karakter)" className={input}
        />
        <button className={btn}>Kirim laporan</button>
      </form>
    </details>
  );
}