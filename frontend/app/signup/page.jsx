"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [step, setStep] = useState("form"); // form | otp
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState("");
  const [devHint, setDevHint] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.signup(form);
      setUserId(data.userId);
      if (data.devOtp) setDevHint(`SMTP not configured — dev code: ${data.devOtp}`);
      setStep("otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api.verifyOtp({ userId, otp });
      login(data.token, data.user);
      router.push("/menu");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="font-display text-2xl text-ink">
          PASSLINE
        </Link>
        <h1 className="mt-6 font-display text-3xl text-ink">
          {step === "form" ? "Create an account" : "Check your email"}
        </h1>

        {step === "form" ? (
          <form onSubmit={handleSignup} className="mt-8 space-y-4">
            <Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field
              label="Email"
              type="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
            />
            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={(v) => setForm({ ...form, password: v })}
            />
            {error && <p className="text-sm text-fire">{error}</p>}
            <button
              disabled={loading}
              className="w-full rounded-ticket bg-ink py-3 text-sm font-semibold text-paper hover:bg-fire transition-colors disabled:opacity-50"
            >
              {loading ? "Creating…" : "Create account"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="mt-8 space-y-4">
            <p className="text-sm text-ink/70">We sent a 6-digit code to {form.email}.</p>
            {devHint && <p className="text-xs text-brass">{devHint}</p>}
            <Field label="Verification code" value={otp} onChange={setOtp} />
            {error && <p className="text-sm text-fire">{error}</p>}
            <button className="w-full rounded-ticket bg-ink py-3 text-sm font-semibold text-paper hover:bg-fire">
              Verify & continue
            </button>
          </form>
        )}

        <p className="mt-8 text-sm text-ink/60">
          Already have an account?{" "}
          <Link href="/login" className="text-fire underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

function Field({ label, type = "text", value, onChange }) {
  return (
    <label className="block">
      <span className="eyebrow text-ink/50">{label}</span>
      <input
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-ticket border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-fire"
      />
    </label>
  );
}
