"use client";
import Link from "next/link";
import React from "react";
import { ExploreDropdown } from "./ExploreDropdown";

type Props = { isActive: (href: string) => boolean; exploreOpen: boolean; setExploreOpen: (v: boolean) => void; exploreRef: React.RefObject<HTMLDivElement | null> };

export function NavGuest({ isActive, exploreOpen, setExploreOpen, exploreRef }: Props) {
  return (
    <>
      <Link href="/" className={isActive("/") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Home</Link>
      <div className="relative" ref={exploreRef}>
        <button onClick={() => setExploreOpen(!exploreOpen)} className={isActive("/explore") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Explore</button>
        <ExploreDropdown open={exploreOpen} onClose={() => setExploreOpen(false)} />
      </div>
      <Link href="/auth" className={isActive("/auth") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Login</Link>
      <Link href="/auth/register" className={isActive("/auth/register") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Register</Link>
    </>
  );
}
