import Link from "next/link";
import PublicNav from "@/components/PublicNav";

const stages = [
  { label: "Fired", note: "Ticket hits the pass" },
  { label: "On the line", note: "Kitchen is cooking" },
  { label: "Up", note: "Ready to run to the table" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-paper">
      <PublicNav />

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
        <div className="grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <p className="eyebrow text-fire">Smart restaurant management</p>
            <h1 className="mt-3 font-display text-6xl leading-[0.95] text-ink md:text-7xl">
              EVERY DISH
              <br />
              CROSSES
              <br />
              THE PASS.
            </h1>
            <p className="mt-6 max-w-md text-base text-ink/70">
              Passline replaces the guesswork between guests, the floor, and the kitchen — live menu
              availability, a real queue instead of a doorway crowd, and one ticket rail everyone can see.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="rounded-ticket bg-fire px-6 py-3 text-sm font-semibold text-paper hover:bg-ink transition-colors"
              >
                View live menu
              </Link>
              <Link
                href="/reserve"
                className="rounded-ticket border border-ink px-6 py-3 text-sm font-semibold text-ink hover:bg-ink hover:text-paper transition-colors"
              >
                Join the queue
              </Link>
            </div>
          </div>

          {/* Signature element: a miniature ticket rail, the same component used live in the kitchen dashboard */}
          <div className="rounded-ticket border border-line bg-ink p-5 shadow-xl">
            <p className="eyebrow mb-4 text-paper/50">Live on the pass — table 5</p>
            <div className="space-y-3">
              {[
                { name: "Paneer Tikka ×2", stage: 2 },
                { name: "Butter Chicken ×1", stage: 1 },
                { name: "Masala Chai ×2", stage: 0 },
              ].map((ticket, idx) => (
                <div key={idx} className="ticket-edge text-paper rounded-ticket bg-steel/40 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm">{ticket.name}</span>
                    <span className="eyebrow text-brass">{stages[ticket.stage].label}</span>
                  </div>
                  <div className="mt-2 h-1 w-full rounded bg-paper/10">
                    <div
                      className="h-1 rounded bg-fire transition-all"
                      style={{ width: `${((ticket.stage + 1) / stages.length) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-rail/60">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="eyebrow text-ink/50">What changes on the floor</p>
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            <Feature
              n="01"
              title="Live availability"
              body="The dish comes off the digital menu the moment the kitchen runs out — not after three guests order it and cancel."
            />
            <Feature
              n="02"
              title="A real queue"
              body="Guests get an honest wait estimate and a notification when their table is ready, instead of hovering by the host stand."
            />
            <Feature
              n="03"
              title="One shared rail"
              body="Kitchen, servers, and the guest's own tracker all read from the same ticket — no more 'is table 5's order out yet?'"
            />
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-xs text-ink/40">
        Built for VibeAthon 6.0 — Smart Restaurant Management System.
      </footer>
    </main>
  );
}

function Feature({ n, title, body }) {
  return (
    <div className="border-t border-ink/15 pt-4">
      <span className="font-mono text-xs text-fire">{n}</span>
      <h3 className="mt-2 font-display text-2xl text-ink">{title}</h3>
      <p className="mt-2 text-sm text-ink/65">{body}</p>
    </div>
  );
}
