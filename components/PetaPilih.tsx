"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { Map as PetaLeaflet, Marker } from "leaflet";
import { PUSAT_DEFAULT } from "@/lib/config";

type Leaflet = typeof import("leaflet");

export default function PetaPilih() {
  const el = useRef<HTMLDivElement>(null);
  const L = useRef<Leaflet | null>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const penanda = useRef<Marker | null>(null);
  const [titik, setTitik] = useState<{ lat: number; lng: number } | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  function taruh(lat: number, lng: number) {
    if (!L.current || !peta.current) return;
    if (penanda.current) {
      penanda.current.setLatLng([lat, lng]);
    } else {
      const ikon = L.current.divIcon({
        html: '<div class="pin">📍</div>',
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
      penanda.current = L.current.marker([lat, lng], { icon: ikon }).addTo(peta.current);
    }
    setTitik({ lat, lng });
  }

  useEffect(() => {
    let batal = false;
    (async () => {
      const lib = await import("leaflet");
      if (batal || !el.current) return;
      L.current = lib;
      const m = lib.map(el.current).setView([PUSAT_DEFAULT.lat, PUSAT_DEFAULT.lng], 13);
      lib
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "© OpenStreetMap contributors",
        })
        .addTo(m);
      m.on("click", (e) => taruh(e.latlng.lat, e.latlng.lng));
      peta.current = m;
    })();
    return () => {
      batal = true;
      peta.current?.remove();
      peta.current = null;
      penanda.current = null;
    };
  }, []);

  function lokasiku() {
    if (!navigator.geolocation) return setInfo("Browser tidak mendukung lokasi.");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        taruh(p.coords.latitude, p.coords.longitude);
        peta.current?.setView([p.coords.latitude, p.coords.longitude], 15);
        setInfo(null);
      },
      () => setInfo("Izin lokasi ditolak. Klik peta untuk memilih manual.")
    );
  }

  return (
    <div>
      <div ref={el} className="isolate z-0 h-64 w-full overflow-hidden rounded-xl border border-line" />
      <input type="hidden" name="lat" value={titik?.lat ?? ""} />
      <input type="hidden" name="lng" value={titik?.lng ?? ""} />
      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-normal text-muted">
        <button type="button" onClick={lokasiku} className="font-semibold text-brand-700 hover:underline">
          📍 Gunakan lokasiku
        </button>
        <span>
          {titik
            ? "Lokasi dipilih. Di publik hanya tampil perkiraan area."
            : "Klik peta untuk menandai lokasi barang."}
        </span>
      </div>
      {info && <p className="mt-1 text-xs text-red-600">{info}</p>}
    </div>
  );
}