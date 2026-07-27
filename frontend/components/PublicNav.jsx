"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/reserve", label: "Reserve" },
  { href: "/track", label: "Track order" },
];

export default function PublicNav() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl tracking-wide text-ink">PASSLINE</span>
          <span className="eyebrow text-ink/40">no.1</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="eyebrow text-ink/70 hover:text-fire transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              {["manager", "admin", "staff", "kitchen"].includes(user.role) && (
                <Link
                  href="/dashboard"
                  className="rounded-ticket border border-ink px-4 py-1.5 text-sm font-medium hover:bg-ink hover:text-paper transition-colors"
                >
                  Dashboard
                </Link>
              )}
              <button onClick={logout} className="text-sm text-ink/60 hover:text-fire">
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-ticket bg-ink px-4 py-1.5 text-sm font-medium text-paper hover:bg-fire transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
