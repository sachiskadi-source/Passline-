"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [needsVerification, setNeedsVerification] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(form);
      login(data.token, data.user);
      router.push("/menu");
    } catch (err) {
      if (err.payload?.needsVerification) setNeedsVerification(err.payload.userId);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    window.handleGoogleCredential = async (response) => {
      try {
        const data = await api.googleLogin(response.credential);
        login(data.token, data.user);
        router.push("/menu");
      } catch (err) {
        setError(err.message);
      }
    };
  }, [login, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6">
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      <div className="w-full max-w-sm">
        <Link href="/" className="font-display text-2xl text-ink">
          PASSLINE
        </Link>
        <h1 className="mt-6 font-display text-3xl text-ink">Sign in</h1>
        <p className="mt-1 text-sm text-ink/60">Table service, staff dashboard, or the kitchen rail.</p>

        {needsVerification ? (
          <VerifyOtpForm userId={needsVerification} onDone={(token, user) => { login(token, user); router.push("/menu"); }} />
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={(v) => setForm({ ...form, password: v })}
            />
            {error && <p className="text-sm text-fire">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-ticket bg-ink py-3 text-sm font-semibold text-paper hover:bg-fire transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}

        <div className="my-6 flex items-center gap-3 text-xs text-ink/40">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>

        <div
          id="g_id_onload"
          data-client_id={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
          data-callback="handleGoogleCredential"
        />
        <div className="g_id_signin" data-type="standard" data-width="100%" data-shape="rectangular" />

        <p className="mt-8 text-sm text-ink/60">
          New here?{" "}
          <Link href="/signup" className="text-fire underline">
            Create an account
          </Link>
        </p>
        <p className="mt-2 text-xs text-ink/40">
          Demo: admin@passline.app / chef@passline.app / server@passline.app / customer@passline.app — password
          Passline@123
        </p>
      </div>
    </main>
  );
}

function VerifyOtpForm({ userId, onDone }) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [devHint, setDevHint] = useState("");

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api.verifyOtp({ userId, otp });
      onDone(data.token, data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  async function resend() {
    const data = await api.resendOtp({ userId });
    if (data.devOtp) setDevHint(`Dev mode — code: ${data.devOtp}`);
  }

  return (
    <form onSubmit={handleVerify} className="mt-8 space-y-4">
      <p className="text-sm text-ink/70">Enter the verification code sent to your email.</p>
      <Field label="6-digit code" value={otp} onChange={setOtp} />
      {devHint && <p className="text-xs text-brass">{devHint}</p>}
      {error && <p className="text-sm text-fire">{error}</p>}
      <button type="submit" className="w-full rounded-ticket bg-ink py-3 text-sm font-semibold text-paper hover:bg-fire">
        Verify & sign in
      </button>
      <button type="button" onClick={resend} className="w-full text-xs text-ink/50 underline">
        Resend code
      </button>
    </form>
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
