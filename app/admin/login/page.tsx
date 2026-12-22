"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/simple/Icon";
import { buttonClass, field, label } from "@/components/simple/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          setError("That email or password is not right. Please check them and try again.");
        } else {
          setError(data?.error || "Something went wrong. Please try again in a minute.");
        }
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not connect. Please check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark-160.png" alt="" className="h-20 w-20 object-contain" />
          <h1 className="mt-4 font-serif text-4xl font-semibold text-plum-900">Welcome back</h1>
          <p className="mt-2 text-lg text-plum-500">Sign in to look after your website and your clients&rsquo; homes.</p>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-[0_20px_50px_-30px_rgba(43,29,63,0.45)] sm:p-8"
        >
          <div>
            <label htmlFor="admin-email" className={label}>
              Your email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className={label}>
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${field} pr-28`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 mt-[3px] flex min-h-11 -translate-y-1/2 items-center gap-1.5 rounded-lg px-3 text-base font-semibold text-plum-700 hover:bg-plum-100 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
              >
                <Icon name="eye" className="h-5 w-5" />
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="flex items-start gap-3 rounded-xl bg-red-50 px-4 py-3.5 text-base font-medium text-red-700">
              <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" disabled={busy} className={`${buttonClass("primary")} w-full`}>
            {busy ? (
              <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" aria-hidden="true" />
            ) : (
              <Icon name="lock" className="h-6 w-6" />
            )}
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-base text-plum-500">
          Forgot your password? Ask the person who set up your website to reset it.
        </p>
      </div>
    </div>
  );
}
