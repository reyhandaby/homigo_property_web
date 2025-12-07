"use client";
import React from "react";

type TopSearchProps = {
  cities: string[];
  selectedCity: string;
  setSelectedCity: (v: string) => void;
  departDate: string;
  setDepartDate: (v: string) => void;
  duration: number;
  setDuration: (v: number) => void;
  priceMax: number | null;
  setPriceMax: (v: number | null) => void;
  categoryQuery: string;
  setCategoryQuery: (v: string) => void;
  onSearch: () => void;
};

function FieldLabel({ children }: { children: React.ReactNode }) { return <label className="text-xs text-gray-600">{children}</label>; }
function SelectCity({ cities, value, onChange }: { cities: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div><FieldLabel>Location</FieldLabel><select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500"><option value="">All</option>{cities.map((c) => (<option key={c} value={c}>{c}</option>))}</select></div>
  );
}
function InputDate({ value, onChange }: { value: string; onChange: (v: string) => void }) { return <div><FieldLabel>Date</FieldLabel><input type="date" value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" /></div>; }
function InputNights({ value, onChange }: { value: number; onChange: (v: number) => void }) { return <div><FieldLabel>Nights</FieldLabel><input type="number" min={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" /></div>; }
function InputPrice({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) { return <div><FieldLabel>Price Max</FieldLabel><input type="number" min={0} value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)} placeholder="e.g. 300000" className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" /></div>; }
function InputType({ value, onChange }: { value: string; onChange: (v: string) => void }) { return <div><FieldLabel>Type</FieldLabel><input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Apartment, Villa..." className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" /></div>; }
function Actions({ onSearch }: { onSearch: () => void }) { return <div className="mt-3 flex items-center justify-end"><button onClick={onSearch} className="rounded-full bg-sky-600 text-white px-5 py-2 text-sm hover:bg-sky-700">Search</button></div>; }

export function TopSearchBar({ cities, selectedCity, setSelectedCity, departDate, setDepartDate, duration, setDuration, priceMax, setPriceMax, categoryQuery, setCategoryQuery, onSearch }: TopSearchProps) {
  return (
    <div className="mt-4 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <SelectCity cities={cities} value={selectedCity} onChange={setSelectedCity} />
        <InputDate value={departDate} onChange={setDepartDate} />
        <InputNights value={duration} onChange={setDuration} />
        <InputPrice value={priceMax} onChange={setPriceMax} />
        <InputType value={categoryQuery} onChange={setCategoryQuery} />
      </div>
      <Actions onSearch={onSearch} />
    </div>
  );
}
