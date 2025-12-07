"use client";
import Link from "next/link";
import Image from "next/image";

type Property = { id: number; name: string; city?: string | null; images: string[]; price_min?: number | null };

function ListingCard({ p, fmt }: { p: Property; fmt: (n?: number | null) => string }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
      <div className="h-44 bg-neutral-100">
        {p.images?.[0] ? (
          <Image src={p.images[0]} alt={p.name} width={640} height={176} className="w-full h-44 object-cover" />
        ) : (
          <div className="w-full h-44 flex items-center justify-center text-sm">No image</div>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-medium text-gray-900">{p.name}</h3>
        <p className="text-sm text-gray-700">{p.city || "-"}</p>
        <div className="mt-2 text-sm text-gray-700">{p.price_min != null ? `Mulai ${fmt(p.price_min)}` : "Tidak tersedia pada tanggal tersebut"}</div>
        <Link href={`/properties/${p.id}`} className="mt-4 block w-full rounded-full border border-neutral-300 text-gray-900 px-4 py-2 text-sm text-center hover:bg-neutral-100">Detail</Link>
      </div>
    </div>
  );
}

function Pagination({ total, page, onPrev, onNext }: { total: number; page: number; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <div className="text-sm text-gray-700">Total {total} properti</div>
      <div className="flex gap-2">
        <button onClick={onPrev} className="rounded-full border border-neutral-300 px-3 py-1 text-sm">Prev</button>
        <div className="text-sm px-2 py-1">Page {page}</div>
        <button onClick={onNext} className="rounded-full border border-neutral-300 px-3 py-1 text-sm">Next</button>
      </div>
    </div>
  );
}

export default function HomeListings({ properties, fmt, total, page, onPrev, onNext }: { properties: Property[]; fmt: (n?: number | null) => string; total: number; page: number; onPrev: () => void; onNext: () => void }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Featured listings</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {properties.map((p) => (<ListingCard key={p.id} p={p} fmt={fmt} />))}
      </div>
      <Pagination total={total} page={page} onPrev={onPrev} onNext={onNext} />
    </section>
  );
}
