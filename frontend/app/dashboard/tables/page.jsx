"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";

const STATUS_COLOR = {
  available: "bg-mint/20 text-mint border-mint/40",
  occupied: "bg-fire/20 text-fire border-fire/40",
  reserved: "bg-brass/20 text-brass border-brass/40",
  cleaning: "bg-paper/10 text-paper/50 border-paper/20",
};

const NEXT = { available: "occupied", occupied: "cleaning", cleaning: "available", reserved: "occupied" };

export default function TablesPage() {
  const [tables, setTables] = useState([]);

  useEffect(() => {
    api.getTables().then((data) => setTables(data.tables));
    const socket = getSocket();
    const onUpdate = ({ table }) =>
      setTables((prev) => prev.map((t) => (t._id === table._id ? table : t)));
    socket?.on("table:updated", onUpdate);
    return () => socket?.off("table:updated", onUpdate);
  }, []);

  async function cycleStatus(table) {
    const next = NEXT[table.status] || "available";
    const data = await api.updateTableStatus(table._id, next);
    setTables((prev) => prev.map((t) => (t._id === table._id ? data.table : t)));
  }

  const zones = [...new Set(tables.map((t) => t.zone))];

  return (
    <div>
      <p className="eyebrow text-fire">Floor</p>
      <h1 className="mt-2 font-display text-4xl">TABLES</h1>
      <p className="mt-2 text-sm text-paper/50">Tap a table to cycle its status.</p>

      {zones.map((zone) => (
        <div key={zone} className="mt-8">
          <p className="eyebrow text-paper/40">{zone}</p>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {tables
              .filter((t) => t.zone === zone)
              .map((table) => (
                <button
                  key={table._id}
                  onClick={() => cycleStatus(table)}
                  className={`ticket-edge rounded-ticket border p-4 text-left transition-colors ${STATUS_COLOR[table.status]}`}
                >
                  <p className="font-display text-2xl">T{table.number}</p>
                  <p className="text-xs opacity-80">Seats {table.capacity}</p>
                  <p className="mt-1 eyebrow">{table.status}</p>
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
