"use client";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TopSearchBar } from "./components/TopSearchBar";
import { CategoryPills } from "./components/CategoryPills";
import { SidebarFilters } from "./components/SidebarFilters";

type Property = {
  id: number;
  name: string;
  city?: string | null;
  images: string[];
  price_min?: number | null;
  rating_avg?: number | null;
};

function ExploreContent() {
  const [cities, setCities] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [departDate, setDepartDate] = useState<string>("");
  const [duration, setDuration] = useState<number>(1);
  const [nameQuery, setNameQuery] = useState<string>("");
  const [categoryQuery, setCategoryQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<'name' | 'price'>("name");
  const [orderDir, setOrderDir] = useState<'asc' | 'desc'>("asc");
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(12);
  const [total, setTotal] = useState<number>(0);
  const [properties, setProperties] = useState<Property[]>([]);
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const searchParams = useSearchParams();
  const fmt = (n?: number | null) => (n == null ? "" : "Rp " + Number(n).toLocaleString("id-ID"));
  const [wishlist, setWishlist] = useState<number[]>([]);

  const fetchCatalog = useCallback(async (override?: { page?: number }) => {
    const url = new URL("http://localhost:8000/api/properties");
    url.searchParams.set("page", String(override?.page ?? page));
    url.searchParams.set("page_size", String(pageSize));
    if (selectedCity) url.searchParams.set("city", selectedCity);
    if (departDate) {
      url.searchParams.set("start_date", departDate);
      const s = new Date(departDate);
      const eDate = new Date(s.getTime() + duration * 24 * 60 * 60 * 1000);
      url.searchParams.set("end_date", eDate.toISOString());
    }
    if (nameQuery) url.searchParams.set("name", nameQuery);
    if (categoryQuery) url.searchParams.set("category", categoryQuery);
    if (priceMax) url.searchParams.set("price_max", String(priceMax));
    url.searchParams.set("sort", sortBy);
    url.searchParams.set("order", orderDir);
    const p = await fetch(url).then((r) => r.json()).catch(() => null);
    if (p?.success) {
      setProperties(p.items || []);
      setTotal(p.total || 0);
      if (override?.page) setPage(override.page);
    }
  }, [page, pageSize, selectedCity, departDate, duration, nameQuery, categoryQuery, priceMax, sortBy, orderDir]);

  const applyQuick = useCallback((label: string) => {
    if (label === 'Apartment') setCategoryQuery('Apartment');
    else if (label === 'Hotel') setCategoryQuery('Hotel');
    else if (label === 'Villa') setCategoryQuery('Villa');
    else if (label === 'Room') setCategoryQuery('Room');
    else if (label === 'Luxury') { setCategoryQuery(''); setPriceMax(null); setSortBy('price'); setOrderDir('desc'); }
    else if (label === 'Budget') { setSortBy('price'); setOrderDir('asc'); setPriceMax(300000); }
    else if (label === 'Beachfront') setSelectedCity('Bali');
    else if (label === 'Family-friendly') setCategoryQuery('House');
    void fetchCatalog({ page: 1 });
  }, [fetchCatalog]);

  useEffect(() => {
    const init = async () => {
      const c = await fetch("http://localhost:8000/api/properties/cities").then((r) => r.json()).catch(() => null);
      if (c?.success) setCities(c.cities || []);
      const cats = await fetch("http://localhost:8000/api/properties/categories").then((r) => r.json()).catch(() => null);
      if (cats?.success) setCategories(cats.categories || []);
      const initialCategory = searchParams.get("category") || "";
      const initialName = searchParams.get("name") || "";
      const initialCity = searchParams.get("city") || "";
      const sd = searchParams.get("start_date") || "";
      const dur = Number(searchParams.get("duration") || "1");
      const pm = searchParams.get("price_max");
      if (initialCategory) setCategoryQuery(initialCategory);
      if (initialName) setNameQuery(initialName);
      if (initialCity) setSelectedCity(initialCity);
      if (sd) setDepartDate(sd);
      if (!Number.isNaN(dur)) setDuration(dur);
      if (pm) setPriceMax(Number(pm));
      await fetchCatalog();
    };
    void init();
  }, [searchParams, fetchCatalog]);


  return (
    <div className="bg-white min-h-screen mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Explore</h1>
      <TopSearchBar cities={cities} selectedCity={selectedCity} setSelectedCity={setSelectedCity} departDate={departDate} setDepartDate={setDepartDate} duration={duration} setDuration={setDuration} priceMax={priceMax} setPriceMax={setPriceMax} categoryQuery={categoryQuery} setCategoryQuery={setCategoryQuery} onSearch={() => fetchCatalog({ page: 1 })} />
      <CategoryPills onApply={(label) => applyQuick(label)} />
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-6">
        <SidebarFilters cities={cities} categories={categories} selectedCity={selectedCity} setSelectedCity={setSelectedCity} departDate={departDate} setDepartDate={setDepartDate} duration={duration} setDuration={setDuration} nameQuery={nameQuery} setNameQuery={setNameQuery} categoryQuery={categoryQuery} setCategoryQuery={setCategoryQuery} sortBy={sortBy} setSortBy={(v) => setSortBy(v)} orderDir={orderDir} setOrderDir={(v) => setOrderDir(v)} onApply={() => fetchCatalog({ page: 1 })} onApplyCategory={(c) => { setCategoryQuery(c); fetchCatalog({ page: 1 }); }} />
        <div className="md:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-700">Total {total} properti</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {properties.map((p) => (
              <div key={p.id} className="rounded-3xl border border-neutral-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="h-44 bg-neutral-100">
                  {p.images?.[0] ? (
                    <Image src={p.images[0]} alt={p.name} width={640} height={176} className="w-full h-44 object-cover" />
                  ) : (
                    <div className="w-full h-44 flex items-center justify-center text-sm">Tidak ada gambar</div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-medium text-gray-900">{p.name}</h3>
                  <p className="text-sm text-gray-700">{p.city || "-"}</p>
                  <div className="mt-2 text-sm text-gray-700">{p.price_min != null ? `Mulai ${fmt(p.price_min)}` : "Tidak tersedia pada tanggal tersebut"}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="text-xs text-gray-700">Rating {p.rating_avg ?? '-'}</div>
                    <button onClick={() => setWishlist((w) => w.includes(p.id) ? w.filter((i) => i !== p.id) : [...w, p.id])} className={`h-6 w-6 rounded-full border ${wishlist.includes(p.id) ? 'bg-rose-200 border-rose-300' : 'bg-white border-neutral-300'} flex items-center justify-center`}>❤</button>
                  </div>
                  <Link href={`/properties/${p.id}`} className="mt-4 block w-full rounded-full border border-neutral-300 text-gray-900 px-4 py-2 text-sm text-center hover:bg-neutral-100">Detail</Link>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <div />
            <div className="flex gap-2">
              <button onClick={() => fetchCatalog({ page: Math.max(page - 1, 1) })} className="rounded-full border border-neutral-300 px-3 py-1 text-sm">Prev</button>
              <div className="text-sm px-2 py-1">Page {page}</div>
              <button onClick={() => { const maxPage = Math.ceil(total / pageSize); if (page < maxPage) fetchCatalog({ page: page + 1 }); }} className="rounded-full border border-neutral-300 px-3 py-1 text-sm">Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-6 py-10">Loading...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
