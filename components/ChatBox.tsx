"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { btn, input } from "@/lib/ui";

export type Pesan = { id: number; pengirim_id: string; isi: string; dibuat_pada: string };

const jam = (ts: string) =>
  new Date(ts).toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit",
  });

export default function ChatBox({
  bookingId, saya, lawan, awal,
}: {
  bookingId: number;
  saya: string;
  lawan: string;
  awal: Pesan[];
}) {
  const supabase = useMemo(() => createClient(), []);
  const [daftar, setDaftar] = useState<Pesan[]>(awal);
  const [teks, setTeks] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const kotak = useRef<HTMLDivElement>(null);

  const tambah = (p: Pesan) =>
    setDaftar((d) => (d.some((x) => x.id === p.id) ? d : [...d, p]));

  useEffect(() => {
    const kanal = supabase
      .channel(`pesan-${bookingId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "pesan", filter: `booking_id=eq.${bookingId}` },
        (payload) => tambah(payload.new as Pesan)
      )
      .subscribe();
    return () => {
      supabase.removeChannel(kanal);
    };
  }, [supabase, bookingId]);

  useEffect(() => {
    if (kotak.current) kotak.current.scrollTop = kotak.current.scrollHeight;
  }, [daftar]);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    const isi = teks.trim();
    if (!isi) return;
    setTeks("");
    setGalat(null);
    const { data, error } = await supabase
      .from("pesan")
      .insert({ booking_id: bookingId, pengirim_id: saya, isi })
      .select("id, pengirim_id, isi, dibuat_pada")
      .single();
    if (error || !data) {
      setGalat("Pesan gagal terkirim. Coba lagi.");
      setTeks(isi);
      return;
    }
    tambah(data as Pesan);
  }

  return (
    <div>
      <div ref={kotak} className="h-80 space-y-2 overflow-y-auto rounded-xl bg-brand-50 p-3">
        {daftar.length === 0 && (
          <p className="pt-24 text-center text-sm text-muted">
            Belum ada pesan. Mulai percakapan dengan {lawan}.
          </p>
        )}
        {daftar.map((p) => {
          const aku = p.pengirim_id === saya;
          return (
            <div key={p.id} className={`flex ${aku ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${aku ? "bg-brand-600 text-white" : "bg-white"}`}>
                <p className="whitespace-pre-line break-words">{p.isi}</p>
                <p className={`mt-0.5 text-[10px] ${aku ? "text-brand-100" : "text-muted"}`}>
                  {jam(p.dibuat_pada)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={kirim} className="mt-2 flex gap-2">
        <input
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          maxLength={1000}
          placeholder={`Pesan untuk ${lawan}…`}
          className={input}
        />
        <button className={btn}>Kirim</button>
      </form>
      {galat && <p className="mt-1 text-xs text-red-600">{galat}</p>}
    </div>
  );
}