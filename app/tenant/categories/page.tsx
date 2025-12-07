"use client";
import { useEffect, useState } from "react";

type Category = { id: number; name: string; description: string | null };

function useToken() {
  return typeof window !== "undefined" ? localStorage.getItem("token") : null;
}

export default function TenantCategoriesPage() {
  const token = useToken();
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [deleting, setDeleting] = useState<Category | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:8000/api/properties/categories/full", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d: { success?: boolean; categories?: Category[] }) => { if (d?.success) setItems(d.categories || []); });
  }, [token]);

  const create = async () => {
    setMessage(null);
    if (!token) return;
    const res = await fetch("http://localhost:8000/api/properties/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, description }),
    });
    const d = await res.json();
    if (d?.success) {
      setItems((prev) => [...prev, d.category]);
      setName(""); setDescription("");
    } else { setMessage(d?.message || "Gagal membuat kategori"); }
  };

  const update = async (id: number, payload: Partial<{ name: string; description: string }>) => {
    setMessage(null);
    if (!token) return;
    const res = await fetch(`http://localhost:8000/api/properties/categories/${id}` , {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (d?.success) {
      setItems((prev) => prev.map((c) => c.id === id ? d.category : c));
      setEditing(null);
    } else { setMessage(d?.message || "Gagal mengubah kategori"); }
  };

  const remove = async (id: number) => {
    setMessage(null);
    if (!token) return;
    const res = await fetch(`http://localhost:8000/api/properties/categories/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    const d = await res.json();
    if (d?.success) {
      setItems((prev) => prev.filter((c) => c.id !== id));
      setDeleting(null);
    } else { setMessage(d?.message || "Gagal menghapus kategori"); }
  };

  if (!token) return null;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-gray-900">Properties Categories</h1>
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="text-sm text-gray-800 font-medium">Buat Kategori Baru</div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama" className="rounded-xl border border-gray-300 px-3 py-2 text-black" />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi" className="rounded-xl border border-gray-300 px-3 py-2 text-black" />
        </div>
        <button onClick={create} disabled={!name} className="mt-3 rounded-full bg-sky-600 text-white px-5 py-2 text-sm disabled:opacity-60">Simpan</button>
        {message && <div className="mt-2 text-sm text-black">{message}</div>}
      </div>

      <div className="mt-6 space-y-3">
        {items.map((c) => (
          <div key={c.id} className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-900 font-medium">{c.name}</div>
            <div className="text-xs text-gray-700">{c.description || "-"}</div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setEditing(c); setEditName(c.name); setEditDescription(c.description || ""); }} className="rounded-full border border-gray-300 px-4 py-1 text-sm">Ubah</button>
              <button onClick={() => setDeleting(c)} className="rounded-full bg-red-600 text-white px-4 py-1 text-sm">Hapus</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6">
            <div className="text-sm text-gray-900 font-medium">Ubah Kategori</div>
            <div className="mt-3 space-y-3">
              <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Nama" className="w-full rounded-xl border border-gray-300 px-3 py-2 text-black" />
              <input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Deskripsi" className="w-full rounded-xl border border-gray-300 px-3 py-2 text-black" />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="rounded-full border border-gray-300 px-4 py-1 text-sm">Batal</button>
              <button onClick={() => update(editing.id, { name: editName, description: editDescription })} disabled={!editName} className="rounded-full bg-sky-600 text-white px-4 py-1 text-sm disabled:opacity-60">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
          <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6">
            <div className="text-sm text-gray-900">Hapus kategori {deleting.name}?</div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setDeleting(null)} className="rounded-full border border-gray-300 px-4 py-1 text-sm">Batal</button>
              <button onClick={() => remove(deleting.id)} className="rounded-full bg-red-600 text-white px-4 py-1 text-sm">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
