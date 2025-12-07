"use client";
import Link from "next/link";
import React from "react";

type Props = { isActive: (href: string) => boolean; profileRef: React.RefObject<HTMLDivElement | null>; profileOpen: boolean; setProfileOpen: (v: boolean) => void; userName?: string | null; onLogout: () => void };

export function NavTenant({ isActive, profileRef, profileOpen, setProfileOpen, userName, onLogout }: Props) {
  return (
    <>
      <Link href="/tenant/profile" className={isActive("/tenant/profile") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Dashboard</Link>
      <Link href="/tenant/properties" className={isActive("/tenant/properties") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Properties</Link>
      <Link href="/tenant/categories" className={isActive("/tenant/categories") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Categories</Link>
      <Link href="/orders/my" className={isActive("/orders/my") ? "text-sky-700 font-medium" : "text-gray-700 hover:text-sky-600 transition-colors"}>Bookings</Link>
      <ProfileMenuTenant profileRef={profileRef} profileOpen={profileOpen} setProfileOpen={setProfileOpen} userName={userName} onLogout={onLogout} />
    </>
  );
}

function ProfileMenuTenant({ profileRef, profileOpen, setProfileOpen, userName, onLogout }: { profileRef: React.RefObject<HTMLDivElement | null>; profileOpen: boolean; setProfileOpen: (v: boolean) => void; userName?: string | null; onLogout: () => void }) {
  return (
    <div className="relative" ref={profileRef}>
      <button onClick={() => setProfileOpen(!profileOpen)} className="text-gray-900 font-medium">{userName || "Profile"}</button>
      {profileOpen && (
        <div className="absolute mt-2 w-44 rounded-xl border border-neutral-200 bg-white shadow">
          <Link href="/tenant/profile" onClick={() => setProfileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-neutral-100">Profile</Link>
          <button onClick={() => { setProfileOpen(false); onLogout(); }} className="block w-full text-left px-3 py-2 text-gray-700 hover:bg-neutral-100">Logout</button>
        </div>
      )}
    </div>
  );
}
