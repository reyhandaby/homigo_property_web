"use client";
import { useState } from "react";

export default function ResetConfirmPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/auth/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Gagal reset password");
      setMessage("Password berhasil direset. Silakan login.");
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-12">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">Konfirmasi Reset Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm text-gray-700">Token</label>
            <input type="text" value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label className="text-sm text-gray-700">Password Baru</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors disabled:opacity-60">{loading ? "Memproses..." : "Reset"}</button>
          {message && <div className="text-sm text-gray-700 mt-2">{message}</div>}
        </form>
      </div>
    </div>
  );
}
