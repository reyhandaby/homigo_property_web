"use client";
import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import HomeHero from "./components/HomeHero";
import HomeListings from "./components/HomeListings";
import { useSearchParams } from "next/navigation";

type Property = {
  id: number;
  name: string;
  description?: string | null;
  city?: string | null;
  province?: string | null;
  address?: string | null;
  images: string[];
  price_min?: number | null;
};

function HomeContent() {
  const [cities, setCities] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [departDate, setDepartDate] = useState<string>("");
  const [duration, setDuration] = useState<number>(1);
  const [nameQuery, setNameQuery] = useState<string>("");
  const [categoryQuery, setCategoryQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<'name' | 'price'>("name");
  const [orderDir, setOrderDir] = useState<'asc' | 'desc'>("asc");
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(9);
  const [total, setTotal] = useState<number>(0);
  const [properties, setProperties] = useState<Property[]>([]);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const searchParams = useSearchParams();
  const fmt = (n?: number | null) => (n == null ? "" : "Rp " + Number(n).toLocaleString("id-ID"));

  const buildUrl = (targetPage: number) => {
    const url = new URL("http://localhost:8000/api/properties");
    url.searchParams.set("page", String(targetPage));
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
    url.searchParams.set("sort", sortBy);
    url.searchParams.set("order", orderDir);
    return url;
  };

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const c = await fetch("http://localhost:8000/api/properties/cities").then((r) => r.json()).catch(() => null);
        if (c?.success) setCities(c.cities || []);
        const initialCategory = searchParams.get("category") || "";
        const initialName = searchParams.get("name") || "";
        const initialCity = searchParams.get("city") || "";
        const sd = searchParams.get("start_date") || "";
        const dur = Number(searchParams.get("duration") || "1");
        if (initialCategory) setCategoryQuery(initialCategory);
        if (initialName) setNameQuery(initialName);
        if (initialCity) setSelectedCity(initialCity);
        if (sd) setDepartDate(sd);
        if (!Number.isNaN(dur)) setDuration(dur);
        const url = new URL("http://localhost:8000/api/properties");
        url.searchParams.set("page", String(page));
        url.searchParams.set("page_size", String(pageSize));
        if (initialCity) url.searchParams.set("city", initialCity);
        if (initialCategory) url.searchParams.set("category", initialCategory);
        if (initialName) url.searchParams.set("name", initialName);
        if (sd) {
          url.searchParams.set("start_date", sd);
          const s = new Date(sd);
          const eDate = new Date(s.getTime() + (dur || 1) * 24 * 60 * 60 * 1000);
          url.searchParams.set("end_date", eDate.toISOString());
        }
        const p = await fetch(url).then((r) => r.json()).catch(() => null);
        if (p?.success) {
          setProperties(p.items || []);
          setTotal(p.total || 0);
        }
      } catch {}
    };
    fetchInitial();
  }, [searchParams, page, pageSize]);

  useEffect(() => {
    const t = setInterval(() => {
      setCarouselIndex((i) => (i + 1) % 3);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = await fetch(buildUrl(1)).then((r) => r.json()).catch(() => null);
    if (p?.success) { setProperties(p.items || []); setTotal(p.total || 0); setPage(1); }
  };

  const banners = [
    { title: "Hunian tenang, nyaman, minimalis", desc: "Telusuri kamar dan apartemen dengan nuansa lembut dan elegan." },
    { title: "Temukan ruang yang cocok", desc: "Studio, apartemen, dan rumah dengan desain bersih dan kalem." },
    { title: "Sewa mudah dan aman", desc: "Pengalaman menyewa yang sederhana dengan sentuhan premium." },
  ];

  return (
    <div className="bg-neutral-50">
      <HomeHero
        banners={banners}
        carouselIndex={carouselIndex}
        cities={cities}
        selectedCity={selectedCity}
        departDate={departDate}
        duration={duration}
        nameQuery={nameQuery}
        categoryQuery={categoryQuery}
        sortBy={sortBy}
        orderDir={orderDir}
        setSelectedCity={setSelectedCity}
        setDepartDate={setDepartDate}
        setDuration={setDuration}
        setNameQuery={setNameQuery}
        setCategoryQuery={setCategoryQuery}
        setSortBy={setSortBy}
        setOrderDir={setOrderDir}
        onSearch={handleSearch}
      />

      <section className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap gap-3">
          {['Rooms','Apartments','Studios','Homes'].map((c) => (
            <span key={c} className="rounded-full border border-neutral-300 bg-white px-4 py-1 text-sm text-gray-800">{c}</span>
          ))}
        </div>
      </section>

      <HomeListings
        properties={properties}
        fmt={fmt}
        total={total}
        page={page}
        onPrev={async () => {
          if (page <= 1) return;
          const p = await fetch(buildUrl(page - 1)).then((r) => r.json()).catch(() => null);
          if (p?.success) { setProperties(p.items || []); setTotal(p.total || 0); setPage(page - 1); }
        }}
        onNext={async () => {
          const maxPage = Math.ceil(total / pageSize);
          if (page >= maxPage) return;
          const p = await fetch(buildUrl(page + 1)).then((r) => r.json()).catch(() => null);
          if (p?.success) { setProperties(p.items || []); setTotal(p.total || 0); setPage(page + 1); }
        }}
      />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { q: "Sangat bersih dan tenang.", a: "Rasa nyaman yang premium." },
            { q: "Proses sewa mudah.", a: "UI minimalis, cepat dipahami." },
            { q: "Unit elegan.", a: "Desain soft dan airy." },
          ].map((t, i) => (
            <div key={i} className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
              <div className="text-sm text-gray-900">“{t.q}”</div>
              <div className="mt-2 text-xs text-gray-600">{t.a}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="rounded-3xl border border-neutral-200 bg-amber-50 p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-gray-900">Mulai perjalanan menyewa hunian yang Anda sukai</div>
            <Link href="/auth/register" className="rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700">Create an account</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-6 py-10">Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}
