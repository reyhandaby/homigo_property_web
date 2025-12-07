"use client";
import React from "react";

type SidebarProps = {
  cities: string[];
  categories: string[];
  selectedCity: string;
  setSelectedCity: (v: string) => void;
  departDate: string;
  setDepartDate: (v: string) => void;
  duration: number;
  setDuration: (v: number) => void;
  nameQuery: string;
  setNameQuery: (v: string) => void;
  categoryQuery: string;
  setCategoryQuery: (v: string) => void;
  sortBy: 'name' | 'price';
  setSortBy: (v: 'name' | 'price') => void;
  orderDir: 'asc' | 'desc';
  setOrderDir: (v: 'asc' | 'desc') => void;
  onApply: () => void;
  onApplyCategory: (cat: string) => void;
};

function Label({ children }: { children: React.ReactNode }) { return <label className="text-sm text-gray-700">{children}</label>; }
function Input({ type, value, onChange, placeholder }: { type: 'text' | 'date' | 'number'; value: string | number; onChange: (v: string | number) => void; placeholder?: string }) {
  const v = typeof value === 'number' ? String(value) : value;
  const handle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    onChange(type === 'number' ? Number(raw) : raw);
  };
  return <input type={type} value={v} onChange={handle} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />;
}
function SortRow({ sortBy, setSortBy, orderDir, setOrderDir }: { sortBy: 'name' | 'price'; setSortBy: (v: 'name' | 'price') => void; orderDir: 'asc' | 'desc'; setOrderDir: (v: 'asc' | 'desc') => void }) { return <div><Label>Sort</Label><div className="mt-1 flex gap-2"><select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'name' | 'price')} className="w-2/3 rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500"><option value="name">Nama</option><option value="price">Harga</option></select><select value={orderDir} onChange={(e) => setOrderDir(e.target.value as 'asc' | 'desc')} className="w-1/3 rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500"><option value="asc">Asc</option><option value="desc">Desc</option></select></div></div>; }

export function SidebarFilters({ cities, categories, selectedCity, setSelectedCity, departDate, setDepartDate, duration, setDuration, nameQuery, setNameQuery, categoryQuery, setCategoryQuery, sortBy, setSortBy, orderDir, setOrderDir, onApply, onApplyCategory }: SidebarProps) {
  return (
    <div className="md:col-span-1">
      <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-4">
        <div><Label>Kota</Label><select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500"><option value="">Semua kota</option>{cities.map((c) => (<option key={c} value={c}>{c}</option>))}</select></div>
        <div><Label>Tanggal</Label><Input type="date" value={departDate} onChange={(v) => setDepartDate(String(v))} /></div>
        <div><Label>Durasi</Label><Input type="number" value={duration} onChange={(v) => setDuration(Number(v))} /></div>
        <div><Label>Nama Properti</Label><Input type="text" value={nameQuery} onChange={(v) => setNameQuery(String(v))} placeholder="Cari nama..." /></div>
        <div><Label>Kategori</Label><Input type="text" value={categoryQuery} onChange={(v) => setCategoryQuery(String(v))} placeholder="Apartment, House..." /></div>
        <SortRow sortBy={sortBy} setSortBy={setSortBy} orderDir={orderDir} setOrderDir={setOrderDir} />
        <button onClick={onApply} className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors">Terapkan</button>
      </div>
      <div className="mt-6">
        <div className="text-sm text-gray-700 mb-2">Kategori Populer</div>
        <div className="flex flex-wrap gap-2">{categories.map((c) => (<button key={c} onClick={() => onApplyCategory(c)} className="rounded-full border border-neutral-300 bg-white px-4 py-1 text-sm text-gray-800 hover:bg-neutral-100">{c}</button>))}</div>
      </div>
    </div>
  );
}
