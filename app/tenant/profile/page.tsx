"use client";
import { useEffect, useState } from "react";

type User = { id: number; name: string; email: string; role: string; verified: boolean; profile_pic?: string | null };
export default function TenantProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }
    fetch("http://localhost:8000/api/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.success) throw new Error();
        if (d.user.role !== "tenant") {
          window.location.href = "/";
          return;
        }
        setUser(d.user);
      })
      .catch(() => {
        window.location.href = "/";
      });
  }, []);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">Profil Tenant</h1>
        <div className="mt-2 text-sm text-gray-700">{user.email}</div>
        <div className="mt-2 text-sm text-gray-700">Status verifikasi: {user.verified ? "Terverifikasi" : "Belum"}</div>
      </div>
    </div>
  );
}
