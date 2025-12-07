"use client";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function useUserInfo() {
  const { data } = useSession();
  const user = (data as unknown as { user?: { name?: string | null; role?: string } })?.user;
  return { role: user?.role, userName: user?.name || null };
}

export function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href;
}

export function useProfileMenu() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  return { ref, open, setOpen };
}

export function useExploreMenu() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  return { ref, open, setOpen };
}

export function useCloseOnOutside(profileRef: React.RefObject<HTMLDivElement | null>, profileOpen: boolean, setProfileOpen: (v: boolean) => void, exploreRef: React.RefObject<HTMLDivElement | null>, exploreOpen: boolean, setExploreOpen: (v: boolean) => void) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const el = profileRef.current;
      if (profileOpen && el && !el.contains(e.target as Node)) setProfileOpen(false);
      const ex = exploreRef.current;
      if (exploreOpen && ex && !ex.contains(e.target as Node)) setExploreOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [profileOpen, exploreOpen, profileRef, exploreRef, setProfileOpen, setExploreOpen]);
}

export function useLogout() {
  return () => signOut({ callbackUrl: "/" });
}
