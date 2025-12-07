"use client";
import React from "react";

type CategoryPillsProps = { onApply: (label: string) => void };

export function CategoryPills({ onApply }: CategoryPillsProps) {
  const pills = ['Apartment','Hotel','Villa','Room','Luxury','Budget','Beachfront','Family-friendly'];
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {pills.map((label) => (
        <button key={label} onClick={() => onApply(label)} className="flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs text-gray-800 hover:bg-neutral-100">
          <span className="inline-block h-4 w-4 rounded-full bg-neutral-200" />
          {label}
        </button>
      ))}
    </div>
  );
}

