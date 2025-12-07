"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";

type Room = {
  id: number;
  name: string;
  price_base: string;
  capacity: number;
  images: string[];
  description?: string | null;
  peak_rates?: { start_date: string; end_date: string; modifier_type: 'percent' | 'nominal'; modifier_value: string; apply_to_all_dates: boolean }[];
  orders?: { start_date: string; end_date: string; status: string }[];
};
type Property = { id: number; name: string; description?: string | null; city?: string | null; images: string[]; rooms: Room[] };

export default function PropertyDetailPage() {
  const params = useParams();
  const id = Number(params?.id);
  const [property, setProperty] = useState<Property | null>(null);
  const [start, setStart] = useState("");
  const [nights, setNights] = useState(1);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [calendarStart, setCalendarStart] = useState<string>(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString();
  });

  const computePrice = (r: Room, date: Date) => {
    let p = Number(r.price_base);
    for (const pr of r.peak_rates || []) {
      const st = new Date(pr.start_date);
      const en = new Date(pr.end_date);
      if (date >= st && date < en) {
        if (pr.modifier_type === 'percent') p += (p * Number(pr.modifier_value)) / 100;
        else p += Number(pr.modifier_value);
      }
    }
    return Math.round(p);
  };
  const isBooked = (r: Room, date: Date) => {
    const next = new Date(date.getTime() + 24 * 60 * 60 * 1000);
    return (r.orders || []).some((o) => new Date(o.start_date) < next && new Date(o.end_date) > date && o.status !== 'canceled');
  };
  const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID');

  useEffect(() => {
    fetch(`http://localhost:8000/api/properties/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (!d?.success) return;
        setProperty(d.property);
        setRoomId(d.property?.rooms?.[0]?.id || null);
      });
  }, [id]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Harus login untuk memesan");
      return;
    }
    if (!roomId) return;
    if (!start) {
      setMessage("Tanggal mulai diperlukan");
      return;
    }
    const startDate = new Date(start);
    const endDate = new Date(startDate.getTime() + nights * 24 * 60 * 60 * 1000);
    const res = await fetch("http://localhost:8000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ room_id: roomId, start_date: startDate.toISOString(), end_date: endDate.toISOString() }),
    });
    const data = await res.json().catch(() => ({}));
    setMessage(res.ok ? "Pesanan dibuat" : data?.message || "Gagal membuat pesanan");
  };

  if (!property) return null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="h-64 bg-neutral-100">
            {property.images?.[0] ? (
              <Image src={property.images[0]} alt={property.name} width={960} height={256} className="w-full h-64 object-cover" />
            ) : (
              <div className="w-full h-64 flex items-center justify-center text-sm">Tidak ada gambar</div>
            )}
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-gray-900">{property.name}</h1>
          <p className="mt-2 text-gray-700 text-sm">{property.description || ""}</p>
          <h2 className="mt-6 text-lg font-medium text-gray-900">Kamar</h2>
          <div className="mt-2 space-y-3">
            {property.rooms.map((r) => (
              <label key={r.id} className="flex items-center gap-2">
                <input type="radio" name="room" checked={roomId === r.id} onChange={() => setRoomId(r.id)} />
                <span className="text-sm text-gray-700">{r.name} • Kapasitas {r.capacity} • Mulai {r.price_base}</span>
              </label>
            ))}
          </div>
          {roomId && (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h3 className="text-md font-medium text-gray-900">Kalender harga (1 bulan)</h3>
                <div className="flex gap-2">
                  <button className="rounded-full border border-gray-300 px-3 py-1 text-sm" onClick={() => {
                    const d = new Date(calendarStart);
                    d.setMonth(d.getMonth() - 1);
                    d.setDate(1);
                    setCalendarStart(d.toISOString());
                  }}>Prev</button>
                  <button className="rounded-full border border-gray-300 px-3 py-1 text-sm" onClick={() => {
                    const d = new Date(calendarStart);
                    d.setMonth(d.getMonth() + 1);
                    d.setDate(1);
                    setCalendarStart(d.toISOString());
                  }}>Next</button>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-7 gap-2">
                {(() => {
                  const r = property.rooms.find((x) => x.id === roomId)!;
                  const startDate = new Date(calendarStart);
                  const endDate = new Date(startDate);
                  endDate.setMonth(endDate.getMonth() + 1);
                  const days: React.ReactElement[] = [];
                  for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
                    const day = new Date(d);
                    const price = computePrice(r, day);
                    const booked = isBooked(r, day);
                    days.push(
                      <div key={day.toISOString()} className={`rounded-xl border px-2 py-2 ${booked ? 'bg-neutral-100 text-gray-400' : 'bg-white'}`}>
                        <div className="text-xs">{day.getDate()}</div>
                        <div className="text-xs">{fmt(price)}</div>
                      </div>
                    );
                  }
                  return days;
                })()}
              </div>
            </div>
          )}
        </div>
        <div>
          <form onSubmit={handleBook} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
            <div>
              <label className="text-sm text-gray-700">Tanggal mulai</label>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
            </div>
            <div>
              <label className="text-sm text-gray-700">Durasi (malam)</label>
              <input type="number" min={1} value={nights} onChange={(e) => setNights(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
            </div>
            <button type="submit" className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors">Pesan</button>
            {message && <div className="text-sm text-gray-700 mt-2">{message}</div>}
          </form>
        </div>
      </div>
    </div>
  );
}
