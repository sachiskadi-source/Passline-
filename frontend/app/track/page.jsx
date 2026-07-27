"use client";
import { useEffect, useState } from "react";
import PublicNav from "@/components/PublicNav";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { getSocket } from "@/lib/socket";

const STAGES = ["new", "preparing", "ready", "served", "billed"];
const STAGE_LABEL = {
  new: "Fired",
  preparing: "On the line",
  ready: "Ready",
  served: "Served",
  billed: "Closed",
};

export default function TrackPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getOrders()
      .then((data) => setOrders(data.orders))
      .finally(() => setLoading(false));

    const socket = getSocket();
    const onUpdate = ({ order }) => {
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === order._id);
        return exists ? prev.map((o) => (o._id === order._id ? order : o)) : prev;
      });
    };
    socket?.on("order:updated", onUpdate);
    socket?.on("order:billed", onUpdate);
    return () => {
      socket?.off("order:updated", onUpdate);
      socket?.off("order:billed", onUpdate);
    };
  }, [user]);

  return (
    <main className="min-h-screen bg-paper">
      <PublicNav />
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="eyebrow text-fire">Your tickets</p>
        <h1 className="mt-2 font-display text-5xl text-ink">TRACK ORDER</h1>

        {authLoading ? null : !user ? (
          <p className="mt-8 text-sm text-ink/60">Sign in to see your order history and live status.</p>
        ) : loading ? (
          <p className="mt-8 text-sm text-ink/50">Loading…</p>
        ) : orders.length === 0 ? (
          <p className="mt-8 text-sm text-ink/60">No orders yet — head to the menu to place one.</p>
        ) : (
          <div className="mt-8 space-y-6">
            {orders.map((order) => (
              <TicketTracker key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function TicketTracker({ order }) {
  const stageIdx = STAGES.indexOf(order.status);
  return (
    <div className="ticket-edge rounded-ticket border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="eyebrow text-ink/50">Ticket #{order.ticketNumber}</p>
        <span className="eyebrow text-fire">{STAGE_LABEL[order.status] || order.status}</span>
      </div>

      <div className="mt-4 flex gap-1">
        {STAGES.slice(0, 4).map((s, i) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded ${i <= stageIdx ? "bg-fire" : "bg-line"}`}
          />
        ))}
      </div>

      <ul className="mt-4 space-y-1">
        {order.items.map((item, i) => (
          <li key={i} className="flex justify-between text-sm text-ink/70">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span className="font-mono">₹{(item.price * item.quantity).toFixed(0)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t border-line pt-3 text-sm font-medium text-ink">
        <span>Total</span>
        <span className="font-mono">₹{order.total.toFixed(0)}</span>
      </div>
    </div>
  );
}
