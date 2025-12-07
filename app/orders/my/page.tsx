"use client";
import { useEffect, useState } from "react";

type Order = { id: number; start_date: string; end_date: string; status: string; total_price: string };

function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/"; return; }
    fetch("http://localhost:8000/api/orders/my", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d: { success?: boolean; orders?: Order[] }) => { if (d?.success) setOrders(d.orders || []); });
  }, []);
  return orders;
}

function OrderItem({ o }: { o: Order }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="text-sm text-gray-700">{new Date(o.start_date).toLocaleDateString()} → {new Date(o.end_date).toLocaleDateString()}</div>
      <div className="text-sm text-gray-700">Status: {o.status}</div>
      <div className="text-sm text-gray-700">Total: {String(o.total_price)}</div>
    </div>
  );
}

function Page({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="bg-white min-h-screen">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        {children}
      </div>
    </div>
  );
}

function List({ items }: { items: Order[] }) {
  return (
    <div className="mt-6 space-y-3">
      {items.map((o) => (<OrderItem key={o.id} o={o} />))}
    </div>
  );
}

export default function MyOrdersPage() {
  const orders = useOrders();
  return (
    <Page title="Pesanan Saya">
      <List items={orders} />
    </Page>
  );
}
