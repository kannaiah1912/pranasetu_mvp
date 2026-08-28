"use client";

import { FormEvent, useState } from "react";
import { ArrowLeft, Loader2, Lock, LogIn, Mail } from "lucide-react";


export default function PatientLoginPage() {
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");

      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email,
          password,
          role: "patient",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to log in.");
      }

      window.location.href = "/";
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}

      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() => (window.location.href = "/")}
            className="flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <div className="flex items-center gap-3">

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
                P
              </div>

              <span className="font-semibold">PranaSetu</span>
            </div>
          </div>
        </div>
      </header>

      {/* Login */}

      <section className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
              <LogIn size={30} />
            </div>

            <p className="mt-6 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Patient Portal
            </p>

            <h1 className="mt-2 text-3xl font-bold">Welcome back</h1>

            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Log in to continue your PranaSetu health journey.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-8"
          >
            {/* Email */}

            <label className="block">
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Email address
              </span>

              <div className="relative mt-2">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400 dark:text-slate-600"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-600 dark:text-slate-400 focus:border-emerald-400 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-700"
                />
              </div>
            </label>

            {/* Password */}

            <label className="mt-5 block">
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Password
              </span>

              <div className="relative mt-2">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400 dark:text-slate-600"
                />

                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-600 dark:text-slate-400 focus:border-emerald-400 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-700"
                />
              </div>
            </label>

            {/* Error */}

            {error && (
              <div className="mt-5 rounded-xl border border-red-400/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-300">
                {error}
              </div>
            )}

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Log in
                </>
              )}
            </button>

            {/* Signup */}

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-600">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => (window.location.href = "/patient/signup")}
                className="font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Create an account
              </button>
            </p>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-slate-500 dark:text-slate-700">
            Your login is protected using a secure HTTP-only session.
          </p>
        </div>
      </section>
    </main>
  );
}
