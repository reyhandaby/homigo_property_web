"use client";
import { useUserInfo, useIsActive, useProfileMenu, useExploreMenu, useCloseOnOutside, useLogout } from "./components/useNavbarState";
import { NavGuest } from "./components/NavGuest";
import { NavUser } from "./components/NavUser";
import { NavTenant } from "./components/NavTenant";

export default function Navbar() {
  const { role, userName } = useUserInfo();
  const isActive = useIsActive();
  const { ref: profileRef, open: profileOpen, setOpen: setProfileOpen } = useProfileMenu();
  const { ref: exploreRef, open: exploreOpen, setOpen: setExploreOpen } = useExploreMenu();
  useCloseOnOutside(profileRef, profileOpen, setProfileOpen, exploreRef, exploreOpen, setExploreOpen);
  const logout = useLogout();
  return (
    <nav className="flex items-center gap-6 text-sm">
      {!role && <NavGuest isActive={isActive} exploreOpen={exploreOpen} setExploreOpen={setExploreOpen} exploreRef={exploreRef} />}
      {role === "user" && <NavUser isActive={isActive} exploreOpen={exploreOpen} setExploreOpen={setExploreOpen} exploreRef={exploreRef} profileRef={profileRef} profileOpen={profileOpen} setProfileOpen={setProfileOpen} userName={userName} />}
      {role === "tenant" && <NavTenant isActive={isActive} profileRef={profileRef} profileOpen={profileOpen} setProfileOpen={setProfileOpen} userName={userName} onLogout={logout} />}
    </nav>
  );
}
