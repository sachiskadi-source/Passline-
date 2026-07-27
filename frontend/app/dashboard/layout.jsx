"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";

const NAV = [
  { href: "/dashboard", label: "Overview", roles: ["manager", "admin"] },
  { href: "/dashboard/orders", label: "Orders (Pass)", roles: ["manager", "admin", "staff", "kitchen"] },
  { href: "/dashboard/tables", label: "Tables", roles: ["manager", "admin", "staff"] },
  { href: "/dashboard/inventory", label: "Inventory", roles: ["manager", "admin", "kitchen"] },
  { href: "/dashboard/staff", label: "Staff", roles: ["manager", "admin"] },
  { href: "/dashboard/customers", label: "Customers", roles: ["manager", "admin"] },
  { href: "/dashboard/sales", label: "Sales", roles: ["manager", "admin"] },
  { href: "/dashboard/ai", label: "AI Insights", roles: ["manager", "admin", "kitchen"] },
];

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || !["manager", "admin", "staff", "kitchen"].includes(user.role))) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink text-paper/60">
        Loading the pass…
      </div>
    );
  }

  const visibleNav = NAV.filter((n) => n.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-ink text-paper">
      <aside className="flex w-60 flex-shrink-0 flex-col border-r border-paper/10 p-5">
        <Link href="/" className="font-display text-2xl tracking-wide">
          PASSLINE
        </Link>
        <p className="eyebrow mt-1 text-paper/40">{user.role}</p>

        <nav className="mt-8 flex-1 space-y-1">
          {visibleNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-ticket px-3 py-2 text-sm transition-colors ${
                  active ? "bg-fire text-paper" : "text-paper/60 hover:bg-paper/5 hover:text-paper"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-paper/10 pt-4">
          <Link href="/menu" className="block text-xs text-paper/40 hover:text-paper">
            ← Back to guest site
          </Link>
          <button onClick={logout} className="text-xs text-paper/40 hover:text-fire">
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
