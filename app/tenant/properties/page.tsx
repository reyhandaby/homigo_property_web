"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type Room = { id: number; name: string; price_base: string; capacity: number; description: string | null; images: string[] };
type Property = { id: number; name: string; description: string | null; city?: string | null; province?: string | null; address?: string | null; images: string[]; category?: { id: number; name: string } | null; rooms: Room[] };
type Category = { id: number; name: string; description?: string | null };

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  return mounted;
}

export default function TenantPropertiesPage() {
  const mounted = useMounted();
  const { data, status } = useSession();
  const token = (data as unknown as { accessToken?: string })?.accessToken || null;
  const [items, setItems] = useState<Property[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [creatingFor, setCreatingFor] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formCapacity, setFormCapacity] = useState(1);
  const [formImagesB64, setFormImagesB64] = useState<string[]>([]);

  const [editingRoom, setEditingRoom] = useState<{ propertyId: number; room: Room } | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCapacity, setEditCapacity] = useState(1);
  const [editImagesB64, setEditImagesB64] = useState<string[]>([]);

  const fetchMine = React.useCallback(async () => {
    if (!token) return;
    const d = await fetch("http://localhost:8000/api/properties/my", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .catch(() => null);
    if (d?.success) setItems(d.properties || []);
  }, [token]);

  const fetchCategories = React.useCallback(async () => {
    if (!token) return;
    const d = await fetch("http://localhost:8000/api/properties/categories/full", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .catch(() => null);
    if (d?.success) setCategories(d.categories || []);
  }, [token]);

useEffect(() => { void fetchMine(); void fetchCategories(); }, [fetchMine, fetchCategories]);

  const resetForm = () => {
    setCreatingFor(null);
    setFormName("");
    setFormPrice("");
    setFormDesc("");
    setFormCapacity(1);
    setFormImagesB64([]);
  };

  // Create Property form state
  const [propName, setPropName] = useState("");
  const [propDesc, setPropDesc] = useState("");
  const [propCity, setPropCity] = useState("");
  const [propProvince, setPropProvince] = useState("");
  const [propAddress, setPropAddress] = useState("");
  const [propCategoryId, setPropCategoryId] = useState<number | "">("");
  const [propImagesB64, setPropImagesB64] = useState<string[]>([]);

  const resetPropForm = () => {
    setPropName("");
    setPropDesc("");
    setPropCity("");
    setPropProvince("");
    setPropAddress("");
    setPropCategoryId("");
    setPropImagesB64([]);
  };

  const readFilesAsBase64 = async (files: FileList): Promise<string[]> => {
    const arr = Array.from(files);
    const tasks = arr.map(
      (f) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = typeof reader.result === "string" ? reader.result : "";
            const commaIndex = result.indexOf(",");
            resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
          };
          reader.onerror = () => reject(new Error("Gagal membaca file"));
          reader.readAsDataURL(f);
        })
    );
    return Promise.all(tasks);
  };

  const handleCreateProperty = async () => {
    if (!token) return;
    setLoading(true);
    setMessage(null);
    try {
      if (!propName.trim() || !propDesc.trim()) {
        setMessage("Nama dan deskripsi properti wajib diisi");
        setLoading(false);
        return;
      }
      if (!propCategoryId) {
        setMessage("Kategori wajib dipilih");
        setLoading(false);
        return;
      }
      if (!propImagesB64.length) {
        setMessage("Minimal satu gambar properti wajib diunggah");
        setLoading(false);
        return;
      }
      const payload = {
        name: propName.trim(),
        description: propDesc.trim(),
        city: propCity.trim() || undefined,
        province: propProvince.trim() || undefined,
        address: propAddress.trim() || undefined,
        category_id: typeof propCategoryId === "number" ? propCategoryId : undefined,
        images_base64: propImagesB64,
      };
      const res = await fetch("http://localhost:8000/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!d?.success) throw new Error(d?.message || "Gagal membuat properti");
      await fetchMine();
      resetPropForm();
      setMessage("Properti berhasil dibuat");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setMessage(msg);
    } finally { setLoading(false); }
  };

  // Edit Property state
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editPropName, setEditPropName] = useState("");
  const [editPropDesc, setEditPropDesc] = useState("");
  const [editPropCity, setEditPropCity] = useState("");
  const [editPropProvince, setEditPropProvince] = useState("");
  const [editPropAddress, setEditPropAddress] = useState("");
  const [editPropCategoryId, setEditPropCategoryId] = useState<number | "">("");
  const [editPropImagesB64, setEditPropImagesB64] = useState<string[]>([]);

  const startEditProperty = (p: Property) => {
    setEditingProperty(p);
    setEditPropName(p.name);
    setEditPropDesc(p.description || "");
    setEditPropCity(p.city || "");
    setEditPropProvince(p.province || "");
    setEditPropAddress(p.address || "");
    setEditPropCategoryId(p.category?.id ?? "");
    setEditPropImagesB64([]);
  };

  const handleUpdateProperty = async () => {
    if (!token || !editingProperty) return;
    setLoading(true);
    setMessage(null);
    try {
      if (!editPropName.trim() || !editPropDesc.trim()) {
        setMessage("Nama dan deskripsi properti wajib diisi");
        setLoading(false);
        return;
      }
      const payload: Record<string, unknown> = {
        name: editPropName.trim(),
        description: editPropDesc.trim(),
        city: editPropCity.trim() || null,
        province: editPropProvince.trim() || null,
        address: editPropAddress.trim() || null,
      };
      if (typeof editPropCategoryId === "number") payload.category_id = editPropCategoryId;
      if (editPropImagesB64.length) payload.images_base64 = editPropImagesB64;
      const res = await fetch(`http://localhost:8000/api/properties/${editingProperty.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!d?.success) throw new Error(d?.message || "Gagal memperbarui properti");
      await fetchMine();
      setEditingProperty(null);
      setMessage("Properti berhasil diperbarui");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setMessage(msg);
    } finally { setLoading(false); }
  };

  const handleDeleteProperty = async (propertyId: number) => {
    if (!token) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`http://localhost:8000/api/properties/${propertyId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await res.json();
      if (!d?.success) throw new Error(d?.message || "Gagal menghapus properti");
      await fetchMine();
      setMessage("Properti berhasil dihapus");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setMessage(msg);
    } finally { setLoading(false); }
  };

  const handleCreate = async (propertyId: number) => {
    if (!token) return;
    setLoading(true);
    setMessage(null);
    try {
      if (!formName.trim() || !formPrice.trim() || !formDesc.trim()) {
        setMessage("Nama, harga, dan deskripsi wajib diisi");
        setLoading(false);
        return;
      }
      const res = await fetch(`http://localhost:8000/api/properties/${propertyId}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: formName.trim(), price_base: formPrice.trim(), description: formDesc.trim(), capacity: formCapacity, images_base64: formImagesB64 }),
      });
      const d = await res.json();
      if (!d?.success) throw new Error(d?.message || "Gagal menambah room");
      await fetchMine();
      resetForm();
      setMessage("Room berhasil ditambahkan");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setMessage(msg);
    } finally { setLoading(false); }
  };

  const startEdit = (propertyId: number, room: Room) => {
    setEditingRoom({ propertyId, room });
    setEditName(room.name);
    setEditPrice(room.price_base);
    setEditDesc(room.description || "");
    setEditCapacity(room.capacity);
    setEditImagesB64([]);
  };

  const handleUpdate = async () => {
    if (!token || !editingRoom) return;
    setLoading(true);
    setMessage(null);
    try {
      if (!editName.trim() || !editPrice.trim() || !editDesc.trim()) {
        setMessage("Nama, harga, dan deskripsi wajib diisi");
        setLoading(false);
        return;
      }
      const { propertyId, room } = editingRoom;
      const payload: Record<string, unknown> = { name: editName.trim(), price_base: editPrice.trim(), description: editDesc.trim(), capacity: editCapacity };
      if (editImagesB64.length) payload.images_base64 = editImagesB64;
      const res = await fetch(`http://localhost:8000/api/properties/${propertyId}/rooms/${room.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!d?.success) throw new Error(d?.message || "Gagal memperbarui room");
      await fetchMine();
      setEditingRoom(null);
      setMessage("Room berhasil diperbarui");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setMessage(msg);
    } finally { setLoading(false); }
  };

  const handleDelete = async (propertyId: number, roomId: number) => {
    if (!token) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`http://localhost:8000/api/properties/${propertyId}/rooms/${roomId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await res.json();
      if (!d?.success) throw new Error(d?.message || "Gagal menghapus room");
      await fetchMine();
      setMessage("Room berhasil dihapus");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setMessage(msg);
    } finally { setLoading(false); }
  };

  if (!mounted || status === "loading") return (<div className="mx-auto max-w-5xl px-6 py-12" />);
  if (!token) {
    window.location.href = "/";
    return null;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-gray-900">Kelola Properti & Rooms</h1>
      {message && <div className="mt-3 rounded-xl border border-neutral-200 bg-white p-3 text-sm text-gray-700">{message}</div>}

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-medium text-gray-900">Tambah Properti</h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm text-black">Nama Properti</label>
              <input type="text" value={propName} onChange={(e) => setPropName(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-black">Deskripsi</label>
              <textarea value={propDesc} onChange={(e) => setPropDesc(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm text-black">Kota</label>
                <input type="text" value={propCity} onChange={(e) => setPropCity(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-black">Provinsi</label>
                <input type="text" value={propProvince} onChange={(e) => setPropProvince(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-black">Alamat</label>
              <input type="text" value={propAddress} onChange={(e) => setPropAddress(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm text-black">Kategori</label>
              <select value={propCategoryId} onChange={(e) => setPropCategoryId(e.target.value ? Number(e.target.value) : "")} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-black">
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-black">Gambar Properti</label>
              <input type="file" accept="image/*" multiple onChange={async (e) => { const fl = e.target.files; if (fl) setPropImagesB64(await readFilesAsBase64(fl)); }} className="w-full text-sm" />
              {propImagesB64.length>0 && (
                <div className="text-xs text-gray-700">{propImagesB64.length} gambar dipilih</div>
              )}
            </div>
            <button disabled={loading} onClick={() => handleCreateProperty()} className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-gray-900 hover:bg-neutral-100">{loading?"Memproses...":"Buat Properti"}</button>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {items.map((p) => (
          <div key={p.id} className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-medium text-gray-900">{p.name}</h2>
                  <p className="text-sm text-gray-700">{p.description || ""}</p>
                  <div className="mt-1 text-xs text-gray-700">{[p.city, p.province].filter(Boolean).join(", ") || "-"}</div>
                  <div className="text-xs text-gray-700">{p.address || ""}</div>
                </div>
                <div className="text-sm text-gray-700">{p.category?.name || "-"}</div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button onClick={() => startEditProperty(p)} className="rounded-full border border-neutral-300 px-3 py-1 text-xs text-gray-900 hover:bg-neutral-100">Edit Properti</button>
                <button onClick={() => handleDeleteProperty(p.id)} className="rounded-full border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50">Hapus Properti</button>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-md font-medium text-gray-900">Rooms</h3>
                  <div className="mt-2 space-y-3">
                    {p.rooms.length === 0 && <div className="text-sm text-gray-600">Belum ada room</div>}
                    {p.rooms.map((r) => (
                      <div key={r.id} className="rounded-xl border border-neutral-200 p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{r.name}</div>
                            <div className="text-xs text-gray-700">Harga: {r.price_base} • Kapasitas: {r.capacity}</div>
                            <div className="text-xs text-gray-700">{r.description || "-"}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => startEdit(p.id, r)} className="rounded-full border border-neutral-300 px-3 py-1 text-xs text-gray-900 hover:bg-neutral-100">Edit</button>
                            <button onClick={() => handleDelete(p.id, r.id)} className="rounded-full border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50">Hapus</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-md font-medium text-gray-900">Tambah Room</h3>
                  <div className="mt-2 space-y-3">
                    <div className="space-y-2">
                      <label className="text-sm text-black">Nama Room</label>
                      <input type="text" value={creatingFor===p.id?formName:""} onChange={(e) => { setCreatingFor(p.id); setFormName(e.target.value); }} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-black">Harga</label>
                      <input type="number" min={0} value={creatingFor===p.id?formPrice:""} onChange={(e) => { setCreatingFor(p.id); setFormPrice(e.target.value); }} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-black">Deskripsi</label>
                      <textarea value={creatingFor===p.id?formDesc:""} onChange={(e) => { setCreatingFor(p.id); setFormDesc(e.target.value); }} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-black">Kapasitas</label>
                      <input type="number" min={1} value={creatingFor===p.id?formCapacity:1} onChange={(e) => { setCreatingFor(p.id); setFormCapacity(Number(e.target.value)); }} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-black">Gambar</label>
                      <input type="file" accept="image/*" multiple onChange={async (e) => { setCreatingFor(p.id); const fl = e.target.files; if (fl) setFormImagesB64(await readFilesAsBase64(fl)); }} className="w-full text-sm" />
                      {creatingFor===p.id && formImagesB64.length>0 && (
                        <div className="text-xs text-gray-700">{formImagesB64.length} gambar dipilih</div>
                      )}
                    </div>
                    <button disabled={loading} onClick={() => handleCreate(p.id)} className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-gray-900 hover:bg-neutral-100">{loading?"Memproses...":"Tambah"}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingProperty && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow">
            <h3 className="text-md font-medium text-gray-900">Edit Properti</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-sm text-black">Nama Properti</label>
                  <input type="text" value={editPropName} onChange={(e) => setEditPropName(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-black">Deskripsi</label>
                  <textarea value={editPropDesc} onChange={(e) => setEditPropDesc(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-sm text-black">Kota</label>
                    <input type="text" value={editPropCity} onChange={(e) => setEditPropCity(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-black">Provinsi</label>
                    <input type="text" value={editPropProvince} onChange={(e) => setEditPropProvince(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-black">Alamat</label>
                  <input type="text" value={editPropAddress} onChange={(e) => setEditPropAddress(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
                </div>
              </div>
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-sm text-black">Kategori</label>
                  <select value={editPropCategoryId} onChange={(e) => setEditPropCategoryId(e.target.value ? Number(e.target.value) : "")} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-black">
                    <option value="">Pilih kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-black">Ganti gambar (menggantikan)</label>
                  <input type="file" accept="image/*" multiple onChange={async (e) => { const fl = e.target.files; if (fl) setEditPropImagesB64(await readFilesAsBase64(fl)); }} className="w-full text-sm" />
                  {editPropImagesB64.length>0 && (
                    <div className="text-xs text-gray-700">{editPropImagesB64.length} gambar baru akan menggantikan gambar lama</div>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => setEditingProperty(null)} className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-gray-900 hover:bg-neutral-100">Batal</button>
                  <button disabled={loading} onClick={() => void handleUpdateProperty()} className="rounded-full border border-sky-300 px-4 py-2 text-sm text-sky-700 hover:bg-sky-50">{loading?"Memproses...":"Simpan"}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingRoom && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow">
            <h3 className="text-md font-medium text-gray-900">Edit Room</h3>
            <div className="mt-4 space-y-3">
              <div className="space-y-2">
                <label className="text-sm text-black">Nama Room</label>
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-black">Harga</label>
                <input type="number" min={0} value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-black">Deskripsi</label>
                <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-black">Kapasitas</label>
                <input type="number" min={1} value={editCapacity} onChange={(e) => setEditCapacity(Number(e.target.value))} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-black">Gambar baru (ditambahkan)</label>
                <input type="file" accept="image/*" multiple onChange={async (e) => { const fl = e.target.files; if (fl) setEditImagesB64(await readFilesAsBase64(fl)); }} className="w-full text-sm" />
                {editImagesB64.length>0 && (
                  <div className="text-xs text-gray-700">{editImagesB64.length} gambar baru akan ditambahkan</div>
                )}
              </div>
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setEditingRoom(null)} className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-gray-900 hover:bg-neutral-100">Batal</button>
                <button disabled={loading} onClick={() => void handleUpdate()} className="rounded-full border border-sky-300 px-4 py-2 text-sm text-sky-700 hover:bg-sky-50">{loading?"Memproses...":"Simpan"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
