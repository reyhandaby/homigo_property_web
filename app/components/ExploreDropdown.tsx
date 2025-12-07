"use client";
import Link from "next/link";
import React from "react";

type Props = { open: boolean; onClose: () => void };

function CatItem({ label, href, onClose }: { label: string; href: string; onClose: () => void }) {
  return (
    <Link href={href} onClick={onClose} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-neutral-100 transition-colors">
      <svg width="16" height="16" viewBox="0 0 16 16" className="opacity-60"><rect x="2" y="3" width="12" height="10" rx="2" fill="#D4D4D4" /><rect x="4" y="5" width="4" height="3" rx="1" fill="#E5E5E5" /><rect x="9" y="5" width="3" height="3" rx="1" fill="#E5E5E5" /></svg>
      <span className="text-sm text-gray-800">{label}</span>
    </Link>
  );
}

function CatList({ onClose }: { onClose: () => void }) {
  const cats = [
    { label: "Apartment", href: "/explore?category=Apartment" },
    { label: "Hotel", href: "/explore?category=Hotel" },
    { label: "Villa", href: "/explore?category=Villa" },
    { label: "Room", href: "/explore?category=Room" },
  ];
  return (
    <div>
      <div className="text-xs tracking-wide text-gray-600 mb-2">Categories</div>
      <div className="space-y-1">{cats.map((c) => <CatItem key={c.label} label={c.label} href={c.href} onClose={onClose} />)}</div>
    </div>
  );
}

function LocItem({ label, href, onClose }: { label: string; href: string; onClose: () => void }) {
  return (
    <Link key={label} href={href} onClick={onClose} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-neutral-100 transition-colors">
      <svg width="16" height="16" viewBox="0 0 16 16" className="opacity-60"><circle cx="8" cy="8" r="6" stroke="#A3A3A3" strokeWidth="1.5" fill="none" /><path d="M2 8h12" stroke="#A3A3A3" strokeWidth="1" /><path d="M8 2v12" stroke="#A3A3A3" strokeWidth="1" /></svg>
      <span className="text-sm text-gray-800">{label}</span>
    </Link>
  );
}

function LocList({ onClose }: { onClose: () => void }) {
  const locs = [
    { label: "Bali", href: "/explore?city=Bali" },
    { label: "Bandung", href: "/explore?city=Bandung" },
    { label: "Jakarta", href: "/explore?city=Jakarta" },
    { label: "Yogyakarta", href: "/explore?city=Yogyakarta" },
  ];
  return (
    <div>
      <div className="text-xs tracking-wide text-gray-600 mb-2">Popular Locations</div>
      <div className="space-y-1">{locs.map((l) => <LocItem key={l.label} label={l.label} href={l.href} onClose={onClose} />)}</div>
    </div>
  );
}

function QuickList({ onClose }: { onClose: () => void }) {
  const qs = [
    { label: "Under 300k", href: "/explore?price_max=300000" },
    { label: "Luxury", href: "/explore?sort=price&order=desc" },
    { label: "Family-friendly", href: "/explore?category=House" },
    { label: "Beachfront", href: "/explore?city=Bali" },
  ];
  return (
    <div className="px-6">
      <div className="text-xs tracking-wide text-gray-600 mb-2">Quick Filters</div>
      <div className="flex flex-wrap gap-2">
        {qs.map((q) => (
          <Link key={q.label} href={q.href} onClick={onClose} className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs text-gray-800 hover:bg-neutral-100 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-neutral-200" />
            {q.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function FooterLink({ onClose }: { onClose: () => void }) {
  return (
    <div className="mt-4 border-t border-neutral-200">
      <Link href="/explore" onClick={onClose} className="flex items-center justify-between px-6 py-4 text-sm text-gray-800 hover:bg-neutral-100">
        <span>All Properties</span>
        <span className="inline-block h-5 w-5 rounded-full bg-neutral-200" />
      </Link>
    </div>
  );
}

export function ExploreDropdown({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="absolute left-0 mt-3 w-[680px] rounded-3xl border border-neutral-200 bg-white shadow-xl transition-all duration-200 ease-out">
      <div className="grid grid-cols-2 gap-6 p-6">
        <CatList onClose={onClose} />
        <LocList onClose={onClose} />
      </div>
      <QuickList onClose={onClose} />
      <FooterLink onClose={onClose} />
    </div>
  );
}
