"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AiInsightsPage() {
  const [forecasts, setForecasts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Ask me about demand, prep quantities, or what's running low." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([api.getForecast(), api.getStockoutAlerts()])
      .then(([f, a]) => {
        setForecasts(f.forecasts);
        setAlerts(a.alerts);
      })
      .finally(() => setLoading(false));
  }, []);

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);
    try {
      const data = await api.askAssistant(text, "staff");
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", text: `Error: ${err.message}` }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <p className="eyebrow text-brass">Platinum · Intelligent operations</p>
      <h1 className="mt-2 font-display text-4xl">AI INSIGHTS</h1>
      <p className="mt-2 text-sm text-paper/50">
        Demand forecasts run on your own order history — no external API key required. The assistant below
        upgrades automatically to Gemini if <span className="font-mono">GEMINI_API_KEY</span> is set.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-ticket border border-paper/10 p-6">
          <p className="eyebrow text-paper/50">Tomorrow&apos;s demand forecast</p>
          {loading ? (
            <p className="mt-4 text-sm text-paper/40">Crunching order history…</p>
          ) : (
            <div className="mt-4 space-y-2">
              {forecasts.slice(0, 8).map((f) => (
                <div key={f.menuItemId} className="flex items-center justify-between text-sm">
                  <span>{f.name}</span>
                  <span className="flex items-center gap-2 font-mono text-paper/60">
                    {f.predictedUnitsTomorrow} units
                    <TrendTag trend={f.trend} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-ticket border border-paper/10 p-6">
          <p className="eyebrow text-fire">Stockout risk</p>
          {loading ? (
            <p className="mt-4 text-sm text-paper/40">Checking inventory…</p>
          ) : alerts.length === 0 ? (
            <p className="mt-4 text-sm text-mint">Nothing at risk based on current demand.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {alerts.map((a) => (
                <div key={a.inventoryItemId} className="ticket-edge rounded-ticket border border-fire/30 bg-fire/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{a.name}</span>
                    <span className="eyebrow text-fire">{a.urgency}</span>
                  </div>
                  <p className="mt-1 text-xs text-paper/50">
                    {a.quantityOnHand} {a.unit} on hand · ~{a.projectedUsageTomorrow} {a.unit}/day projected
                    {a.daysOfStockLeft !== null && ` · ${a.daysOfStockLeft}d left`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-ticket border border-paper/10 p-6">
        <p className="eyebrow text-brass">AI assistant</p>
        <div className="mt-4 max-h-72 space-y-3 overflow-y-auto">
          {messages.map((m, i) => (
            <div key={i} className={`text-sm ${m.role === "user" ? "text-paper" : "text-paper/60"}`}>
              <span className="eyebrow mr-2 text-paper/30">{m.role === "user" ? "You" : "Passline AI"}</span>
              {m.text}
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. What should I prep extra of tomorrow?"
            className="flex-1 rounded-ticket border border-paper/20 bg-transparent px-3 py-2 text-sm outline-none focus:border-fire"
          />
          <button
            disabled={sending}
            className="rounded-ticket bg-fire px-4 py-2 text-sm font-semibold hover:bg-brass transition-colors disabled:opacity-50"
          >
            {sending ? "…" : "Ask"}
          </button>
        </form>
      </div>
    </div>
  );
}

function TrendTag({ trend }) {
  const color =
    trend === "rising" ? "text-mint" : trend === "falling" ? "text-fire" : "text-paper/40";
  const arrow = trend === "rising" ? "↑" : trend === "falling" ? "↓" : "→";
  return <span className={color}>{arrow}</span>;
}
