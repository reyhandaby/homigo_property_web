"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

type User = { id: number; name: string; email: string; role: string; verified: boolean; profile_pic?: string | null };
type Order = { id: number; start_date: string; end_date: string; total_price: string; status: string };
function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="mt-1">
      <div className="h-2.5 bg-neutral-200 rounded-full overflow-hidden">
        <div className="h-2.5 bg-gradient-to-r from-sky-500 to-cyan-500 rounded-full transition-[width] duration-200" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function UserProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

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
        if (!d?.success) throw new Error(d?.message || "Gagal memuat profil");
        setUser(d.user);
        setForm({ name: d.user.name || "", email: d.user.email || "", password: "" });
      })
      .catch(() => {
        window.location.href = "/";
      });
    fetch("http://localhost:8000/api/orders/my", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success) setOrders(d.orders || []);
      })
      .catch(() => {});
  }, []);

  const handleUpdate = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    let profile_pic_base64 = undefined as string | undefined;
    let profile_pic_name = undefined as string | undefined;
    setUploading(true);
    setUploadProgress(5);
    if (file) {
      profile_pic_name = file.name;
      const fileToBase64 = (f: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = (reader.result as string) || "";
          const base64 = result.includes(",") ? result.split(",")[1] : result;
          resolve(base64);
        };
        reader.onerror = () => reject(new Error("Gagal membaca file"));
        reader.readAsDataURL(f);
      });
      const base64 = await fileToBase64(file);
      profile_pic_base64 = base64;
      setUploadProgress(60);
    }
    const res = await fetch("http://localhost:8000/api/users/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, profile_pic_name, profile_pic_base64 }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data?.message || "Gagal memperbarui profil");
      setUploading(false);
      return;
    }
    setUploadProgress(100);
    setUploading(false);
    setMessage("Profil berhasil diperbarui");
    setUser(data.user);
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 bg-neutral-50">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 rounded-full overflow-hidden border border-neutral-200 bg-amber-50">
                {preview ? (
                  <Image src={preview} alt="Preview" fill unoptimized className="object-cover" />
                ) : (
                  (() => {
                    const p = user?.profile_pic;
                    const url = !p
                      ? null
                      : p.startsWith("http")
                        ? p
                        : `http://localhost:8000${p.startsWith("/") ? "" : "/"}${p}`;
                    return url ? (
                      <Image src={url} alt={user?.name || "Profile"} fill className="object-cover" />
                    ) : (
                    <div className="h-full w-full flex items-center justify-center text-sm text-gray-700">{(user?.name || "").slice(0,1).toUpperCase()}</div>
                    );
                  })()
                )}
              </div>
              <div className="flex-1">
                <div className="text-lg font-semibold text-gray-900">{user?.name}</div>
                <div className="text-sm text-gray-700">{user?.email}</div>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs text-gray-800">
                  <span>Role</span>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-gray-900">{user?.role}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-700"><path d="M12 12c2.761 0 5-2.239 5-5S14.761 2 12 2 7 4.239 7 7s2.239 5 5 5Zm0 2c-4.418 0-8 2.239-8 5v2h16v-2c0-2.761-3.582-5-8-5Z" fill="currentColor"/></svg>
              <span>Personal details</span>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-black">Nama</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div>
                <label className="text-sm text-black">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div>
                <label className="text-sm text-black">Password baru</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div>
                <label className="text-sm text-black">Foto profil</label>
                <div className="flex items-center gap-2">
                  <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0] || null; if (f && f.size > 1024 * 1024) { setMessage("File terlalu besar (>1MB)"); e.target.value = ""; return; } setFile(f); setPreview(f ? URL.createObjectURL(f) : null); }} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                  {preview && (
                    <button onClick={() => { setPreview(null); setFile(null); }} className="mt-1 rounded-full border border-neutral-300 px-3 py-2 text-sm">Hapus</button>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4">
              <div className="text-xs text-gray-600">Gunakan foto maksimum 1MB</div>
              <button onClick={() => handleUpdate()} className="rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700">Simpan</button>
            </div>
            {uploading && (
              <div className="mt-2">
                <div className="text-xs text-gray-700">{uploadProgress < 60 ? "Mengonversi gambar" : uploadProgress < 100 ? "Menyimpan" : "Selesai"} · {uploadProgress}%</div>
                <ProgressBar percent={uploadProgress} />
              </div>
            )}
            {message && <div className="text-sm text-black mt-2">{message}</div>}
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-700"><path d="M20 2H4a2 2 0 0 0-2 2v16l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" fill="currentColor"/></svg>
              <span>Saved properties</span>
            </div>
            <div className="mt-4 rounded-2xl border border-neutral-200 bg-amber-50 p-4 text-sm text-gray-800">Belum ada properti tersimpan</div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-700"><path d="M6 2h12a2 2 0 0 1 2 2v16l-6-3-6 3V4a2 2 0 0 1 2-2Z" fill="currentColor"/></svg>
              <span>Recent bookings</span>
            </div>
            <div className="mt-4 space-y-3">
              {orders.length === 0 && (
                <div className="rounded-2xl border border-neutral-200 bg-amber-50 p-4 text-sm text-gray-800">Belum ada pemesanan</div>
              )}
              {orders.map((o) => (
                <div key={o.id} className="rounded-2xl border border-neutral-200 bg-white p-4">
                  <div className="text-sm text-gray-900">#{o.id} • {new Date(o.start_date).toLocaleDateString()} → {new Date(o.end_date).toLocaleDateString()}</div>
                  <div className="text-xs text-gray-600">Total: {o.total_price} • Status: {o.status}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-700"><path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H3V5Zm0 6h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8Z" fill="currentColor"/></svg>
              <span>Contact information</span>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">Email</div>
                <div className="text-sm text-gray-900">{user?.email}</div>
              </div>
              <div className="border-t border-neutral-200" />
              <div className="text-xs text-gray-600">Untuk mengubah email, gunakan bagian Personal details</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
