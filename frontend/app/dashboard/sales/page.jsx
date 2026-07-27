"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function SalesPage() {
  const [range, setRange] = useState("7d");
  const [sales, setSales] = useState(null);
  const [ops, setOps] = useState(null);

  useEffect(() => {
    api.getSales(range).then(setSales);
    api.getOperations(range).then(setOps);
  }, [range]);

  return (
    <div>
      <p className="eyebrow text-fire">Performance</p>
      <div className="mt-2 flex items-center justify-between">
        <h1 className="font-display text-4xl">SALES</h1>
        <div className="flex gap-1">
          {["1d", "7d", "30d", "90d"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-ticket border px-3 py-1 text-xs eyebrow transition-colors ${
                range === r ? "border-fire bg-fire text-paper" : "border-paper/20 text-paper/50"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Revenue" value={sales ? `₹${sales.totalRevenue.toFixed(0)}` : "—"} />
        <Stat label="Orders" value={sales?.totalOrders ?? "—"} />
        <Stat label="Avg order value" value={sales ? `₹${sales.avgOrderValue.toFixed(0)}` : "—"} />
        <Stat label="Avg wait" value={ops ? `${ops.avgWaitMinutes}m` : "—"} />
      </div>

      <div className="mt-8 rounded-ticket border border-paper/10 p-6">
        <p className="eyebrow text-paper/50">Top-selling dishes</p>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sales?.topItems || []} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid stroke="#ffffff10" horizontal={false} />
              <XAxis type="number" stroke="#F1F3EF66" fontSize={11} />
              <YAxis type="category" dataKey="name" stroke="#F1F3EF66" fontSize={11} width={140} />
              <Tooltip contentStyle={{ background: "#1C1B19", border: "1px solid #ffffff20", fontSize: 12 }} />
              <Bar dataKey="quantity" fill="#B08D57" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-ticket border border-paper/10 p-4">
      <p className="eyebrow text-paper/40">{label}</p>
      <p className="mt-1 font-display text-3xl">{value}</p>
    </div>
  );
}
