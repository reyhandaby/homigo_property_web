"use client";
import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function VerifyContent() {
  const sp = useSearchParams();
  const [token, setToken] = useState(sp.get("token") || "");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Gagal verifikasi");
      setMessage("Verifikasi berhasil. Silakan login kembali.");
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Gagal kirim ulang verifikasi");
      setMessage("Email verifikasi telah dikirim ulang.");
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-12">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">Verifikasi Email & Set Password</h1>
        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <div>
            <label className="text-sm text-black">Token</label>
            <input type="text" value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
          </div>
          <div>
            <label className="text-sm text-black">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors disabled:opacity-60">{loading ? "Memproses..." : "Verifikasi"}</button>
        </form>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900">Kirim Ulang Email Verifikasi</h2>
          <form onSubmit={handleResend} className="mt-4 space-y-4">
            <div>
              <label className="text-sm text-black">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors disabled:opacity-60">{loading ? "Memproses..." : "Kirim Ulang"}</button>
          </form>
        </div>

        {message && <div className="text-sm text-black mt-4">{message}</div>}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-6 py-12">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
