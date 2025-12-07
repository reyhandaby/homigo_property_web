"use client";
import Link from "next/link";

type Props = {
  banners: { title: string; desc: string }[];
  carouselIndex: number;
  cities: string[];
  selectedCity: string;
  departDate: string;
  duration: number;
  nameQuery: string;
  categoryQuery: string;
  sortBy: 'name' | 'price';
  orderDir: 'asc' | 'desc';
  setSelectedCity: (v: string) => void;
  setDepartDate: (v: string) => void;
  setDuration: (v: number) => void;
  setNameQuery: (v: string) => void;
  setCategoryQuery: (v: string) => void;
  setSortBy: (v: 'name' | 'price') => void;
  setOrderDir: (v: 'asc' | 'desc') => void;
  onSearch: (e: React.FormEvent) => void;
};

function BannerCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-amber-50">
      <div className="p-8">
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">{title}</h1>
        <p className="mt-2 text-gray-700">{desc}</p>
      </div>
    </div>
  );
}

function LoginRow() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3">
      <Link href="/auth" className="rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors">Login</Link>
      <Link href="/auth/register" className="rounded-full border border-neutral-300 text-gray-900 px-6 py-2.5 text-sm hover:bg-neutral-100 transition-colors">Create an account</Link>
    </div>
  );
}

function SelectCity({ cities, value, onChange }: { cities: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm text-gray-700">Kota</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500">
        <option value="">Semua kota</option>
        {cities.map((c) => (<option key={c} value={c}>{c}</option>))}
      </select>
    </div>
  );
}

function InputDate({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm text-gray-700">Tanggal</label>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
    </div>
  );
}

function InputDuration({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="text-sm text-gray-700">Durasi</label>
      <input type="number" min={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
    </div>
  );
}

function InputName({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm text-gray-700">Nama Properti</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Cari nama..." className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
    </div>
  );
}

function InputCategory({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm text-gray-700">Kategori</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Apartment, House..." className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
    </div>
  );
}

function SortSelects({ sortBy, orderDir, setSortBy, setOrderDir }: { sortBy: 'name' | 'price'; orderDir: 'asc' | 'desc'; setSortBy: (v: 'name' | 'price') => void; setOrderDir: (v: 'asc' | 'desc') => void }) {
  return (
    <div>
      <label className="text-sm text-gray-700">Sort</label>
      <div className="mt-1 flex gap-2">
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'name' | 'price')} className="w-2/3 rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500">
          <option value="name">Nama</option>
          <option value="price">Harga</option>
        </select>
        <select value={orderDir} onChange={(e) => setOrderDir(e.target.value as 'asc' | 'desc')} className="w-1/3 rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500">
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
      </div>
    </div>
  );
}

function SearchForm(p: Props) {
  return (
    <form onSubmit={p.onSearch} className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SelectCity cities={p.cities} value={p.selectedCity} onChange={p.setSelectedCity} />
        <InputDate value={p.departDate} onChange={p.setDepartDate} />
        <InputDuration value={p.duration} onChange={p.setDuration} />
        <InputName value={p.nameQuery} onChange={p.setNameQuery} />
        <InputCategory value={p.categoryQuery} onChange={p.setCategoryQuery} />
        <SortSelects sortBy={p.sortBy} orderDir={p.orderDir} setSortBy={p.setSortBy} setOrderDir={p.setOrderDir} />
      </div>
      <button type="submit" className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors">Cari</button>
    </form>
  );
}

export default function HomeHero(p: Props) {
  const b = p.banners[p.carouselIndex];
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-10">
          <div>
            <BannerCard title={b.title} desc={b.desc} />
            <LoginRow />
          </div>
          <div>
            <SearchForm {...p} />
          </div>
        </div>
      </div>
    </section>
  );
}
