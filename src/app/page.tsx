"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  HeartPulse,
  LogIn,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "patient" | "doctor" | string;
};

export default function Home() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showLoginChoice, setShowLoginChoice] = useState(false);

  // ======================================================
  // CHECK LOGIN SESSION
  // ======================================================

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();

      if (data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Session check failed:", error);
      setUser(null);
    } finally {
      setCheckingSession(false);
    }
  }

  // ======================================================
  // DASHBOARDS
  // ======================================================

  function goToPatientDashboard() {
    window.location.href = "/patient/dashboard";
  }

  function goToDoctorDashboard() {
    window.location.href = "/doctor/dashboard";
  }

  // ======================================================
  // LOGOUT
  // ======================================================

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      setUser(null);
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  // ======================================================
  // UI
  // ======================================================

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* ==================================================
          NAVBAR
      ================================================== */}

      <nav className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          {/* Logo */}

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <div>
              <h1 className="text-xl font-bold">Prana-setu</h1>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                Digital First Responder
              </p>
            </div>
          </div>

          {/* Desktop navigation */}

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#how-it-works"
              className="text-sm text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              How it works
            </a>

            <a
              href="#technology"
              className="text-sm text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              Technology
            </a>

            <a
              href="#about"
              className="text-sm text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              About
            </a>

            {/* ==================================================
                LOGIN / DASHBOARD
            ================================================== */}

            {/* Visitor */}

            {!checkingSession && !user && (
              <button
                type="button"
                onClick={() => setShowLoginChoice(true)}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm transition hover:bg-slate-100 dark:border-white/20 dark:hover:bg-white/10"
              >
                <LogIn size={16} />
                Login
              </button>
            )}

            {/* Patient */}

            {!checkingSession && user?.role === "patient" && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToPatientDashboard}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Patient Dashboard
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-white/20 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  Logout
                </button>
              </div>
            )}

            {/* Doctor */}

            {!checkingSession && user?.role === "doctor" && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToDoctorDashboard}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-400"
                >
                  Doctor Dashboard
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-white/20 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ==================================================
          HERO
      ================================================== */}

      <section className="relative overflow-hidden">
        <div className="absolute left-1/2 top-20 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-24 text-center md:py-32">
          {/* Badge */}

          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-600 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Healthcare starts before the hospital
          </div>

          {/* Heading */}

          <h2 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Bridging the gap between
            <span className="block text-emerald-400">
              patients and critical care.
            </span>
          </h2>

          {/* Description */}

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400 sm:text-lg">
            Prana-setu helps capture basic health information, understand
            symptoms in your language, assess urgency, and create a doctor-ready
            clinical summary.
          </p>

          {/* ==================================================
              MAIN BUTTONS
          ================================================== */}

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            {/* ==================================================
                START ASSESSMENT

                Visible:
                - Visitors
                - Patients

                Hidden:
                - Doctors
            ================================================== */}

            {(!user || user.role === "patient") && (
              <button
                type="button"
                onClick={() => {
                  window.location.href = "/assessment";
                }}
                className="rounded-xl bg-emerald-500 px-7 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Start Health Assessment
              </button>
            )}

            {/* ==================================================
                LOGIN

                Only visible when nobody is logged in.
            ================================================== */}

            {!checkingSession && !user && (
              <button
                type="button"
                onClick={() => setShowLoginChoice(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-7 py-4 font-semibold transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <LogIn size={18} />
                Login
              </button>
            )}

            {/* ==================================================
                PATIENT DASHBOARD
            ================================================== */}

            {!checkingSession && user?.role === "patient" && (
              <button
                type="button"
                onClick={goToPatientDashboard}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-7 py-4 font-semibold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <UserRound size={18} />
                Patient Dashboard
                <ArrowRight size={18} />
              </button>
            )}

            {/* ==================================================
                DOCTOR DASHBOARD

                Doctor gets dashboard only.
                No Start Assessment button.
            ================================================== */}

            {!checkingSession && user?.role === "doctor" && (
              <button
                type="button"
                onClick={goToDoctorDashboard}
                className="flex items-center justify-center gap-2 rounded-xl border border-blue-400/20 bg-blue-500/10 px-7 py-4 font-semibold text-blue-600 transition hover:bg-blue-500/20 dark:text-blue-300"
              >
                <Stethoscope size={18} />
                Doctor Dashboard
                <ArrowRight size={18} />
              </button>
            )}
          </div>

          {/* Logged-in user */}

          {user && (
            <p className="mt-5 text-xs text-slate-500">
              Logged in as{" "}
              <span className="text-slate-700 dark:text-slate-300">
                {user.name}
              </span>
            </p>
          )}

          <p className="mt-5 text-xs text-slate-500">
            AI-assisted assessment • Designed for mobile • Emergency-first
          </p>
        </div>
      </section>

      {/* ==================================================
          CORE FEATURES
      ================================================== */}

      <section
        id="how-it-works"
        className="border-t border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              How Prana-setu works
            </p>

            <h3 className="mt-3 text-3xl font-bold sm:text-4xl">
              Sense. Listen. Triage. Bridge.
            </h3>

            <p className="mt-4 text-slate-600 dark:text-slate-400">
              A simple assessment workflow designed to reduce the information
              gap between patients and healthcare providers.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              number="01"
              icon="♡"
              title="Sense"
              description="Capture basic vital information using available smartphone or medical-device inputs."
            />

            <FeatureCard
              number="02"
              icon="◉"
              title="Listen"
              description="Let patients describe their symptoms naturally using voice or text."
            />

            <FeatureCard
              number="03"
              icon="✦"
              title="Triage"
              description="Analyze structured information and classify cases as critical, urgent, or stable."
            />

            <FeatureCard
              number="04"
              icon="↗"
              title="Bridge"
              description="Generate a structured clinical summary that can be shared with a healthcare provider."
            />
          </div>
        </div>
      </section>

      {/* ==================================================
          TECHNOLOGY
      ================================================== */}

      <section
        id="technology"
        className="border-t border-slate-200 dark:border-white/10"
      >
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
                Built for accessibility
              </p>

              <h3 className="mt-3 text-3xl font-bold sm:text-4xl">
                Healthcare technology designed around the patient.
              </h3>

              <p className="mt-5 leading-7 text-slate-600 dark:text-slate-400">
                Prana-setu is designed around the challenges highlighted in our
                vision: limited diagnostic access, communication barriers, and
                delays in reaching appropriate care.
              </p>

              <div className="mt-8 space-y-5">
                <TechnologyItem
                  title="Multilingual"
                  description="Patients can communicate symptoms naturally rather than relying on medical terminology."
                />

                <TechnologyItem
                  title="AI-assisted"
                  description="Patient descriptions can be converted into structured information for triage."
                />

                <TechnologyItem
                  title="Emergency-first"
                  description="Critical cases are prioritized for immediate medical attention."
                />
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5">
              <div className="rounded-2xl border border-slate-200 bg-slate-100 p-6 dark:border-white/10 dark:bg-slate-950">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    Sample Assessment
                  </span>

                  <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400">
                    RED
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <VitalCard label="Heart Rate" value="112" unit="BPM" />

                  <VitalCard label="SpO₂" value="91" unit="%" />
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                  <p className="text-xs text-slate-500">Symptoms detected</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs dark:bg-white/10">
                      Chest pain
                    </span>

                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs dark:bg-white/10">
                      Breathing difficulty
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 p-4">
                  <p className="font-semibold text-red-400">
                    Immediate attention recommended
                  </p>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    High-risk symptoms detected during assessment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          ABOUT
      ================================================== */}

      <section
        id="about"
        className="border-t border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            Our mission
          </p>

          <h3 className="mt-3 text-3xl font-bold sm:text-4xl">
            Every minute matters.
          </h3>

          <p className="mt-5 leading-8 text-slate-600 dark:text-slate-400">
            Prana-setu aims to reduce the gap between the moment a patient needs
            help and the moment a healthcare professional receives the
            information needed to act.
          </p>

          {/* ==================================================
              BOTTOM START ASSESSMENT

              Hidden for doctors.
          ================================================== */}

          {(!user || user.role === "patient") && (
            <button
              type="button"
              onClick={() => {
                window.location.href = "/assessment";
              }}
              className="mt-8 rounded-xl bg-emerald-500 px-7 py-3 font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Start an Assessment
            </button>
          )}
        </div>
      </section>

      {/* ==================================================
          FOOTER
      ================================================== */}

      <footer className="border-t border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Prana-setu. Digital First Responder.</p>

          <p>Healthcare starts before the hospital.</p>
        </div>
      </footer>

      {/* ==================================================
          LOGIN ROLE SELECTION MODAL
      ================================================== */}

      {showLoginChoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:p-8">
            {/* Close */}

            <button
              type="button"
              onClick={() => setShowLoginChoice(false)}
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X size={20} />
            </button>

            {/* Modal heading */}

            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <LogIn size={27} />
              </div>

              <h2 className="mt-5 text-2xl font-bold">Choose your login</h2>

              <p className="mt-2 text-sm text-slate-500">
                Select the account type you want to use.
              </p>
            </div>

            <div className="mt-7 space-y-4">
              {/* ==================================================
                  PATIENT LOGIN
              ================================================== */}

              <button
                type="button"
                onClick={() => {
                  window.location.href = "/patient/login";
                }}
                className="group w-full rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-emerald-400/40 hover:bg-emerald-500/5 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <UserRound size={24} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold">Patient Login</h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Access your health assessments and medical history.
                    </p>
                  </div>

                  <ArrowRight
                    size={19}
                    className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-emerald-400"
                  />
                </div>
              </button>

              {/* ==================================================
                  DOCTOR LOGIN
              ================================================== */}

              <button
                type="button"
                onClick={() => {
                  window.location.href = "/doctor/login";
                }}
                className="group w-full rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-blue-400/40 hover:bg-blue-500/5 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                    <Stethoscope size={24} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold">Doctor Login</h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Review patient assessments and clinical information.
                    </p>
                  </div>

                  <ArrowRight
                    size={19}
                    className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-blue-400"
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* ======================================================
   FEATURE CARD
====================================================== */

function FeatureCard({
  number,
  icon,
  title,
  description,
}: {
  number: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-white/[0.07] dark:border-white/10 dark:bg-white/5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{number}</span>

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-lg text-emerald-400">
          {icon}
        </span>
      </div>

      <h4 className="mt-6 text-xl font-semibold">{title}</h4>

      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

/* ======================================================
   TECHNOLOGY ITEM
====================================================== */

function TechnologyItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400" />

      <div>
        <h4 className="font-semibold">{title}</h4>

        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ======================================================
   VITAL CARD
====================================================== */

function VitalCard({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
      <p className="text-xs text-slate-500">{label}</p>

      <div className="mt-2">
        <span className="text-2xl font-bold">{value}</span>

        <span className="ml-1 text-xs text-slate-500">{unit}</span>
      </div>
    </div>
  );
}
