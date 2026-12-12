"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Map as PetaLeaflet } from "leaflet";
import { PUSAT_DEFAULT } from "@/lib/config";

export type Titik = {
  id: number; nama: string; lat: number; lng: number; emoji: string; harga: string;
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

export default function PetaBarang({
  titik, pusat, radiusKm, tinggi = "h-[420px]",
}: {
  titik: Titik[];
  pusat: { lat: number; lng: number } | null;
  radiusKm: number | null;
  tinggi?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = JSON.stringify([titik, pusat, radiusKm]);

  useEffect(() => {
    let batal = false;
    let peta: PetaLeaflet | undefined;
    (async () => {
      const L = await import("leaflet");
      if (batal || !el.current) return;
      const tengah = pusat ?? titik[0] ?? PUSAT_DEFAULT;
      peta = L.map(el.current).setView([tengah.lat, tengah.lng], 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      }).addTo(peta);

      titik.forEach((t) => {
        const ikon = L.divIcon({
          html: `<div class="pin">${esc(t.emoji)}</div>`,
          className: "",
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
        L.marker([t.lat, t.lng], { icon: ikon })
          .addTo(peta!)
          .bindPopup(
            `<b>${esc(t.nama)}</b><br>${esc(t.harga)}<br><a href="/barang/${t.id}">Lihat detail</a>`
          );
      });

      if (pusat) {
        L.circleMarker([pusat.lat, pusat.lng], { radius: 8 }).addTo(peta).bindTooltip("Lokasimu");
        if (radiusKm) {
          const c = L.circle([pusat.lat, pusat.lng], { radius: radiusKm * 1000 }).addTo(peta);
          peta.fitBounds(c.getBounds());
        }
      } else if (titik.length > 1) {
        peta.fitBounds(titik.map((t) => [t.lat, t.lng] as [number, number]), { padding: [30, 30] });
      }
    })();
    return () => {
      batal = true;
      peta?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);

  return <div ref={el} className={`isolate z-0 ${tinggi} w-full overflow-hidden rounded-2xl border border-line`} />;
}