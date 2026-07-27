"use client";
import { useEffect, useMemo, useState } from "react";
import PublicNav from "@/components/PublicNav";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

export default function MenuPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState({}); // { menuItemId: quantity }
  const [placing, setPlacing] = useState(false);
  const [confirmedTicket, setConfirmedTicket] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getMenu()
      .then((data) => setItems(data.items))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ item: items.find((i) => i._id === id), qty }))
        .filter((c) => c.item),
    [cart, items]
  );
  const total = cartItems.reduce((s, c) => s + c.item.price * c.qty, 0);

  function changeQty(id, delta) {
    setCart((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  }

  async function placeOrder() {
    if (!user) {
      router.push("/login");
      return;
    }
    setError("");
    setPlacing(true);
    try {
      const payload = {
        orderType: "takeaway",
        items: cartItems.map((c) => ({ menuItemId: c.item._id, quantity: c.qty })),
      };
      const data = await api.createOrder(payload);
      setConfirmedTicket(data.order);
      setCart({});
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper pb-32">
      <PublicNav />
      <div className="mx-auto max-w-6xl px-6 pt-10">
        <p className="eyebrow text-fire">Live menu</p>
        <h1 className="mt-2 font-display text-5xl text-ink">TONIGHT&apos;S MENU</h1>
        <p className="mt-2 text-sm text-ink/60">
          Availability updates in real time — a greyed-out dish means the kitchen just ran out.
        </p>

        {confirmedTicket && (
          <div className="ticket-edge mt-6 rounded-ticket border border-mint bg-mint/10 px-5 py-4">
            <p className="eyebrow text-mint">Ticket #{confirmedTicket.ticketNumber} fired</p>
            <p className="mt-1 text-sm text-ink/70">
              Your order is on the pass. Track it any time from{" "}
              <a href="/track" className="underline">
                Track order
              </a>
              .
            </p>
          </div>
        )}

        {loading ? (
          <p className="mt-12 text-sm text-ink/50">Loading menu…</p>
        ) : (
          <div className="mt-10 space-y-12">
            {categories.map((cat) => (
              <section key={cat}>
                <h2 className="font-display text-2xl text-ink/80">{cat}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {items
                    .filter((i) => i.category === cat)
                    .map((item) => (
                      <MenuCard key={item._id} item={item} qty={cart[item._id] || 0} onChange={changeQty} />
                    ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink text-paper">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div>
              <p className="eyebrow text-paper/50">
                {cartItems.reduce((s, c) => s + c.qty, 0)} items
              </p>
              <p className="font-display text-2xl">₹{total.toFixed(0)}</p>
            </div>
            {error && <p className="text-sm text-fire">{error}</p>}
            <button
              onClick={placeOrder}
              disabled={placing}
              className="rounded-ticket bg-fire px-6 py-3 text-sm font-semibold text-paper hover:bg-brass transition-colors disabled:opacity-50"
            >
              {placing ? "Firing ticket…" : user ? "Send to kitchen" : "Sign in to order"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function MenuCard({ item, qty, onChange }) {
  return (
    <div
      className={`ticket-edge rounded-ticket border border-line bg-white p-4 ${
        !item.isAvailable ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${item.isVeg ? "bg-mint" : "bg-fire"}`} />
            <h3 className="font-medium text-ink">{item.name}</h3>
          </div>
          <p className="mt-1 text-sm text-ink/60">{item.description}</p>
          {item.tags?.length > 0 && (
            <p className="eyebrow mt-1 text-brass">{item.tags.join(" · ")}</p>
          )}
        </div>
        <span className="font-mono text-sm text-ink whitespace-nowrap">₹{item.price}</span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        {item.isAvailable ? (
          <span className="eyebrow text-mint">Available</span>
        ) : (
          <span className="eyebrow text-fire">86&apos;d for tonight</span>
        )}
        {item.isAvailable && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => onChange(item._id, -1)}
              className="h-7 w-7 rounded-ticket border border-line text-ink hover:border-fire"
            >
              –
            </button>
            <span className="w-4 text-center font-mono text-sm">{qty}</span>
            <button
              onClick={() => onChange(item._id, 1)}
              className="h-7 w-7 rounded-ticket border border-line text-ink hover:border-fire"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
