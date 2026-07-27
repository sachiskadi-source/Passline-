"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function OverviewPage() {
  const [sales, setSales] = useState(null);
  const [ops, setOps] = useState(null);
  const [inventory, setInventory] = useState(null);

  useEffect(() => {
    api.getSales("7d").then(setSales).catch(() => {});
    api.getOperations("7d").then(setOps).catch(() => {});
    api.getInventory().then(setInventory).catch(() => {});
  }, []);

  return (
    <div>
      <p className="eyebrow text-fire">Overview</p>
      <h1 className="mt-2 font-display text-4xl">LAST 7 DAYS</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Revenue" value={sales ? `₹${sales.totalRevenue.toFixed(0)}` : "—"} />
        <Stat label="Orders" value={sales?.totalOrders ?? "—"} />
        <Stat label="Avg prep time" value={ops ? `${ops.avgPrepTimeMinutes}m` : "—"} />
        <Stat label="Low stock items" value={inventory?.lowStockCount ?? "—"} accent={inventory?.lowStockCount > 0} />
      </div>

      <div className="mt-10 rounded-ticket border border-paper/10 p-6">
        <p className="eyebrow text-paper/50">Revenue by day</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sales?.dailyRevenue || []}>
              <CartesianGrid stroke="#ffffff10" vertical={false} />
              <XAxis dataKey="date" stroke="#F1F3EF66" fontSize={11} tickLine={false} />
              <YAxis stroke="#F1F3EF66" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#1C1B19", border: "1px solid #ffffff20", fontSize: 12 }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#C4432B" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 rounded-ticket border border-paper/10 p-6">
        <p className="eyebrow text-paper/50">Top-selling dishes (7d)</p>
        <div className="mt-4 space-y-2">
          {(sales?.topItems || []).map((item) => (
            <div key={item.name} className="flex items-center justify-between text-sm">
              <span>{item.name}</span>
              <span className="font-mono text-paper/60">{item.quantity} sold</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="rounded-ticket border border-paper/10 p-4">
      <p className="eyebrow text-paper/40">{label}</p>
      <p className={`mt-1 font-display text-3xl ${accent ? "text-fire" : "text-paper"}`}>{value}</p>
    </div>
  );
}
