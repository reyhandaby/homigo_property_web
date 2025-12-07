"use client";
import Link from "next/link";
import React from "react";
import { ExploreDropdown } from "./ExploreDropdown";

type Props = { isActive: (href: string) => boolean; exploreOpen: boolean; setExploreOpen: (v: boolean) => void; exploreRef: React.RefObject<HTMLDivElement | null>; profileRef: React.RefObject<HTMLDivElement | null>; profileOpen: boolean; setProfileOpen: (v: boolean) => void; userName?: string | null };

function ExploreLink({ isActive, exploreOpen, setExploreOpen, exploreRef }: { isActive: (href: string) => boolean; exploreOpen: boolean; setExploreOpen: (v: boolean) => void; exploreRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="relative" ref={exploreRef}>
      <button onClick={() => setExploreOpen(!exploreOpen)} className={isActive("/explore") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Explore</button>
      <ExploreDropdown open={exploreOpen} onClose={() => setExploreOpen(false)} />
    </div>
  );
}

function ProfileMenu({ profileRef, profileOpen, setProfileOpen, userName }: { profileRef: React.RefObject<HTMLDivElement | null>; profileOpen: boolean; setProfileOpen: (v: boolean) => void; userName?: string | null }) {
  return (
    <div className="relative" ref={profileRef}>
      <button onClick={() => setProfileOpen(!profileOpen)} className="text-gray-900 font-medium">{userName || "Profile"}</button>
      {profileOpen && (
        <div className="absolute mt-2 w-44 rounded-xl border border-neutral-200 bg-white shadow">
          <Link href="/user/profile" onClick={() => setProfileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-neutral-100">Profile</Link>
        </div>
      )}
    </div>
  );
}

export function NavUser({ isActive, exploreOpen, setExploreOpen, exploreRef, profileRef, profileOpen, setProfileOpen, userName }: Props) {
  return (
    <>
      <Link href="/" className={isActive("/") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Home</Link>
      <ExploreLink isActive={isActive} exploreOpen={exploreOpen} setExploreOpen={setExploreOpen} exploreRef={exploreRef} />
      <Link href="/orders/my" className={isActive("/orders/my") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Bookings</Link>
      <ProfileMenu profileRef={profileRef} profileOpen={profileOpen} setProfileOpen={setProfileOpen} userName={userName} />
    </>
  );
}
