"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCustomers().then((data) => setCustomers(data.customers)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <p className="eyebrow text-fire">Guests</p>
      <h1 className="mt-2 font-display text-4xl">CUSTOMERS</h1>

      {loading ? (
        <p className="mt-8 text-sm text-paper/50">Loading…</p>
      ) : (
        <div className="mt-8 overflow-hidden rounded-ticket border border-paper/10">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-paper/10 text-paper/40">
              <tr>
                <th className="eyebrow px-4 py-3 font-normal">Name</th>
                <th className="eyebrow px-4 py-3 font-normal">Email</th>
                <th className="eyebrow px-4 py-3 font-normal">Total spend</th>
                <th className="eyebrow px-4 py-3 font-normal">Loyalty pts</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-paper/5">
                  <td className="px-4 py-3">{c.name}</td>
                  <td className="px-4 py-3 text-paper/60">{c.email}</td>
                  <td className="px-4 py-3 font-mono">₹{c.totalSpend.toFixed(0)}</td>
                  <td className="px-4 py-3 font-mono text-brass">{c.loyaltyPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
