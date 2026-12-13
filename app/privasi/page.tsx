export const metadata = { title: "Kebijakan Privasi – Qrent" };

export default function Privasi() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold">Kebijakan Privasi Qrent</h1>
      <p className="text-muted">Draf awal. Perlu ditinjau sebelum rilis publik.</p>
      <h2 className="pt-2 font-semibold">Data yang kami kumpulkan</h2>
      <p>Nama, alamat email, area dan perkiraan lokasi barang, alamat lengkap barang, foto barang dan foto kondisi, pesan antar pengguna, serta riwayat booking dan ulasan.</p>
      <h2 className="pt-2 font-semibold">Cara data dipakai</h2>
      <p>Data dipakai untuk menjalankan layanan: menampilkan iklan, memproses booking, memungkinkan chat, dan menangani laporan.</p>
      <h2 className="pt-2 font-semibold">Siapa yang melihat data</h2>
      <p>Lokasi iklan hanya tampil sebagai perkiraan area. Alamat lengkap hanya terlihat oleh pemilik dan penyewa yang bookingnya disetujui. Foto kondisi dan chat hanya terlihat oleh kedua pihak pada booking tersebut dan admin saat menangani laporan.</p>
      <h2 className="pt-2 font-semibold">Penyimpanan</h2>
      <p>Data disimpan pada penyedia layanan basis data dan penyimpanan berkas yang kami gunakan.</p>
      <h2 className="pt-2 font-semibold">Hak pengguna</h2>
      <p>Kamu dapat meminta perubahan atau penghapusan data akunmu dengan menghubungi pengelola Qrent.</p>
    </main>
  );
}