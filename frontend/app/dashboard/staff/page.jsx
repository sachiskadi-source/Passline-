"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    api.getStaff().then((data) => setStaff(data.staff)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function toggleDuty(member) {
    await api.updateStaff(member._id, { isOnDuty: !member.isOnDuty });
    load();
  }

  return (
    <div>
      <p className="eyebrow text-fire">Team</p>
      <h1 className="mt-2 font-display text-4xl">STAFF</h1>

      {loading ? (
        <p className="mt-8 text-sm text-paper/50">Loading…</p>
      ) : (
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {staff.map((member) => (
            <div key={member._id} className="ticket-edge rounded-ticket border border-paper/10 p-4">
              <p className="font-medium">{member.user?.name}</p>
              <p className="eyebrow mt-1 text-brass">{member.position}</p>
              <p className="mt-1 text-xs text-paper/50">{member.shift} shift</p>
              <button
                onClick={() => toggleDuty(member)}
                className={`mt-3 w-full rounded-ticket border py-1.5 text-xs eyebrow transition-colors ${
                  member.isOnDuty
                    ? "border-mint/40 text-mint hover:bg-mint/10"
                    : "border-paper/20 text-paper/50 hover:border-paper/40"
                }`}
              >
                {member.isOnDuty ? "On duty" : "Off duty"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
