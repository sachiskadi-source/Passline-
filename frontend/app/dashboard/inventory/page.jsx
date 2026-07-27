"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    Promise.all([api.getInventory(), api.getMenu()])
      .then(([inv, menu]) => {
        setItems(inv.items);
        setMenuItems(menu.items);
      })
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function restock(id, qty) {
    await api.restockItem(id, qty);
    load();
  }

  async function toggleAvailability(item) {
    const data = await api.toggleAvailability(item._id, !item.isAvailable);
    setMenuItems((prev) => prev.map((m) => (m._id === item._id ? data.item : m)));
  }

  return (
    <div>
      <p className="eyebrow text-fire">Stock</p>
      <h1 className="mt-2 font-display text-4xl">INVENTORY</h1>

      {loading ? (
        <p className="mt-8 text-sm text-paper/50">Loading…</p>
      ) : (
        <div className="mt-8 overflow-hidden rounded-ticket border border-paper/10">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-paper/10 text-paper/40">
              <tr>
                <th className="eyebrow px-4 py-3 font-normal">Item</th>
                <th className="eyebrow px-4 py-3 font-normal">On hand</th>
                <th className="eyebrow px-4 py-3 font-normal">Reorder at</th>
                <th className="eyebrow px-4 py-3 font-normal">Status</th>
                <th className="eyebrow px-4 py-3 font-normal">Restock</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const low = item.quantityOnHand <= item.reorderThreshold;
                return (
                  <tr key={item._id} className="border-b border-paper/5">
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3 font-mono">
                      {item.quantityOnHand} {item.unit}
                    </td>
                    <td className="px-4 py-3 font-mono text-paper/50">
                      {item.reorderThreshold} {item.unit}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`eyebrow ${low ? "text-fire" : "text-mint"}`}>
                        {low ? "Reorder now" : "Stocked"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => restock(item._id, 10)}
                        className="rounded-ticket border border-paper/20 px-3 py-1 text-xs hover:border-fire hover:text-fire"
                      >
                        +10 {item.unit}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-10">
        <p className="eyebrow text-fire">Live availability</p>
        <h2 className="mt-1 font-display text-2xl">86 A DISH</h2>
        <p className="mt-1 text-sm text-paper/50">
          Toggling a dish off pulls it from the guest menu instantly.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {menuItems.map((item) => (
            <button
              key={item._id}
              onClick={() => toggleAvailability(item)}
              className={`ticket-edge flex items-center justify-between rounded-ticket border px-4 py-2.5 text-sm transition-colors ${
                item.isAvailable
                  ? "border-mint/40 bg-mint/10 text-mint"
                  : "border-fire/40 bg-fire/10 text-fire"
              }`}
            >
              <span className="text-paper">{item.name}</span>
              <span className="eyebrow">{item.isAvailable ? "Available" : "86'd"}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
