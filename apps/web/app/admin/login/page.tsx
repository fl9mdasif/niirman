"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const field =
  "min-h-12 w-full rounded-xl border border-cream/20 bg-cream/5 px-3.5 py-3 text-base text-cream placeholder:text-cream/40 focus:border-amber";

export default function AdminLoginPage() {
  const id = useId();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setError(body?.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink px-5 py-16">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-cream/10 bg-glass p-7">
        <h1 className="font-display text-2xl text-cream">Niirman Admin</h1>
        <p className="mt-1.5 text-sm text-cream/70">Sign in to manage products, projects and leads.</p>

        <div className="mt-6 space-y-3.5">
          <div>
            <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium text-cream/85">
              Email
            </label>
            <input
              id={`${id}-email`}
              type="email"
              required
              autoComplete="username"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor={`${id}-password`} className="mb-1.5 block text-sm font-medium text-cream/85">
              Password
            </label>
            <input
              id={`${id}-password`}
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={field}
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-amber">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-amber font-semibold text-ink transition-colors hover:bg-amber/90 disabled:opacity-60"
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
