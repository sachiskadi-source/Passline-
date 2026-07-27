"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";

const COLUMNS = [
  { status: "new", label: "Fired" },
  { status: "preparing", label: "On the line" },
  { status: "ready", label: "Up" },
  { status: "served", label: "Served" },
];

const NEXT_STATUS = { new: "preparing", preparing: "ready", ready: "served", served: "billed" };

export default function KitchenOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    api.getOrders().then((data) => setOrders(data.orders));

    const socket = getSocket();
    const upsert = ({ order }) =>
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === order._id);
        return exists ? prev.map((o) => (o._id === order._id ? order : o)) : [order, ...prev];
      });
    socket?.on("order:new", upsert);
    socket?.on("order:updated", upsert);
    socket?.on("order:billed", upsert);
    return () => {
      socket?.off("order:new", upsert);
      socket?.off("order:updated", upsert);
      socket?.off("order:billed", upsert);
    };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  async function advance(order) {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    if (next === "billed") {
      await api.billOrder(order._id, "cash");
    } else {
      await api.updateOrderStatus(order._id, next);
    }
  }

  return (
    <div>
      <p className="eyebrow text-fire">The pass</p>
      <h1 className="mt-2 font-display text-4xl">TICKET RAIL</h1>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-4">
        {COLUMNS.map((col) => (
          <div key={col.status}>
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow text-paper/50">{col.label}</p>
              <span className="font-mono text-xs text-paper/30">
                {orders.filter((o) => o.status === col.status).length}
              </span>
            </div>
            <div className="space-y-3">
              {orders
                .filter((o) => o.status === col.status)
                .map((order) => (
                  <TicketCard key={order._id} order={order} now={now} onAdvance={() => advance(order)} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TicketCard({ order, now, onAdvance }) {
  const elapsedMin = Math.floor((now - new Date(order.placedAt).getTime()) / 60000);
  const late = order.status !== "served" && elapsedMin >= 15;

  return (
    <div
      className={`ticket-edge rounded-ticket border p-4 ${
        late ? "border-fire bg-fire/10" : "border-paper/15 bg-steel/40"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm">#{order.ticketNumber}</span>
        <span className={`font-mono text-xs ${late ? "text-fire" : "text-paper/50"}`}>{elapsedMin}m</span>
      </div>
      <p className="eyebrow mt-1 text-brass">
        {order.table ? `Table ${order.table.number}` : order.orderType}
      </p>

      <ul className="mt-3 space-y-1">
        {order.items.map((item, i) => (
          <li key={i} className="text-sm">
            {item.quantity}× {item.name}
            {item.notes && <span className="text-paper/40"> — {item.notes}</span>}
          </li>
        ))}
      </ul>

      {order.status !== "served" && (
        <button
          onClick={onAdvance}
          className="mt-4 w-full rounded-ticket bg-fire py-2 text-xs font-semibold uppercase tracking-wide hover:bg-brass transition-colors"
        >
          {order.status === "new" && "Start cooking"}
          {order.status === "preparing" && "Mark ready"}
          {order.status === "ready" && "Mark served"}
        </button>
      )}
    </div>
  );
}
