"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PublicNav from "@/components/PublicNav";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function ReservePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [partySize, setPartySize] = useState(2);
  const [requestedTime, setRequestedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) return router.push("/login");
    setError("");
    setLoading(true);
    try {
      const data = await api.createReservation({
        partySize: Number(partySize),
        requestedTime: requestedTime ? new Date(requestedTime).toISOString() : new Date().toISOString(),
        notes,
      });
      setResult(data.reservation);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <PublicNav />
      <div className="mx-auto max-w-lg px-6 py-16">
        <p className="eyebrow text-fire">Table & queue</p>
        <h1 className="mt-2 font-display text-5xl text-ink">JOIN THE LINE</h1>
        <p className="mt-2 text-sm text-ink/60">
          If a table is open, you&apos;re seated immediately. Otherwise, we&apos;ll give you a real
          wait estimate and notify you the moment it&apos;s ready.
        </p>

        {result ? (
          <div className="ticket-edge mt-8 rounded-ticket border border-line bg-white p-6">
            <p className="eyebrow text-fire">
              {result.status === "confirmed" ? "Table confirmed" : `Queue position #${result.queuePosition}`}
            </p>
            <p className="mt-2 font-display text-4xl text-ink">
              {result.status === "confirmed" ? "You're in" : `~${result.estimatedWaitMinutes} min`}
            </p>
            <p className="mt-2 text-sm text-ink/60">
              Party of {result.partySize}. We&apos;ll notify you here and by email when your table is ready.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="eyebrow text-ink/50">Party size</span>
              <input
                type="number"
                min={1}
                max={20}
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="mt-1.5 w-full rounded-ticket border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-fire"
              />
            </label>
            <label className="block">
              <span className="eyebrow text-ink/50">Preferred time (optional — leave blank for now)</span>
              <input
                type="datetime-local"
                value={requestedTime}
                onChange={(e) => setRequestedTime(e.target.value)}
                className="mt-1.5 w-full rounded-ticket border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-fire"
              />
            </label>
            <label className="block">
              <span className="eyebrow text-ink/50">Notes (optional)</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="mt-1.5 w-full rounded-ticket border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-fire"
                placeholder="Birthday, high chair needed, allergy notes…"
              />
            </label>
            {error && <p className="text-sm text-fire">{error}</p>}
            <button
              disabled={loading}
              className="w-full rounded-ticket bg-ink py-3 text-sm font-semibold text-paper hover:bg-fire transition-colors disabled:opacity-50"
            >
              {loading ? "Joining…" : user ? "Join the line" : "Sign in to reserve"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
