"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  ClipboardList,
  Clock3,
  Loader2,
  LogOut,
  Plus,
  UserRound,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Home,
} from "lucide-react";

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type PossibleCondition = {
  name: string;
  confidence: "low" | "moderate" | "high";
  reason: string;
};

type Assessment = {
  _id: string;
  triageLevel?: string;
  possibleConditions?: PossibleCondition[];
  doctorNotes?: string;
  doctorNotesUpdatedAt?: string;
  createdAt?: string;

  status?: "new" | "reviewed";

  patient?: {
    name?: string;
    age?: string;
    gender?: string;
    location?: string;
  };

  symptoms?: {
    selectedSymptoms?: string[];
    description?: string;
  };

  vitals?: {
    skipped?: boolean;
    heartRate?: string;
    spo2?: string;
    temperature?: string;
    systolic?: string;
    diastolic?: string;
  };
};

export default function PatientDashboard() {
  const [user, setUser] = useState<SessionUser | null>(null);

  const [assessments, setAssessments] = useState<Assessment[]>([]);

  const [loading, setLoading] = useState(true);

  const [loggingOut, setLoggingOut] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const sessionResponse = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      const sessionData = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionData.success) {
        window.location.href = "/patient/login";
        return;
      }

      if (sessionData.user.role !== "patient") {
        window.location.href = "/patient/login";
        return;
      }

      setUser(sessionData.user);

      const assessmentResponse = await fetch("/api/assessments?mine=true", {
        cache: "no-store",
      });

      const assessmentData = await assessmentResponse.json();

      if (!assessmentResponse.ok || !assessmentData.success) {
        throw new Error(
          assessmentData.message || "Unable to load assessments.",
        );
      }

      setAssessments(assessmentData.assessments || []);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load your dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true);

      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href = "/patient/login";
    } catch (error) {
      console.error(error);

      setLoggingOut(false);

      alert("Unable to logout. Please try again.");
    }
  }

  function formatDate(date?: string) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getPriorityClasses(level?: string) {
    switch (level) {
      case "emergency":
        return "bg-red-500/10 text-red-600 border-red-400/30 dark:text-red-300 dark:border-red-400/20";

      case "high":
        return "bg-orange-500/10 text-orange-600 border-orange-400/30 dark:text-orange-300 dark:border-orange-400/20";

      case "moderate":
        return "bg-amber-500/10 text-amber-600 border-amber-400/30 dark:text-amber-300 dark:border-amber-400/20";

      case "low":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-400/30 dark:text-emerald-300 dark:border-emerald-400/20";

      default:
        return "bg-slate-100 text-slate-500 border-slate-200 dark:bg-white/5 dark:text-slate-400 dark:border-white/10";
    }
  }

  function getPriorityLabel(level?: string) {
    switch (level) {
      case "emergency":
        return "Emergency";

      case "high":
        return "High";

      case "moderate":
        return "Moderate";

      case "low":
        return "Low";

      default:
        return "Unknown";
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-emerald-500 dark:text-emerald-400"
          />

          <p className="mt-4 text-sm text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="border-b border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          {/* Logo */}

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <div>
              <p className="font-bold">PranaSetu</p>

              <p className="text-xs text-slate-500 dark:text-slate-600">
                Patient Portal
              </p>
            </div>
          </div>

          {/* Header Actions */}

          <div className="flex items-center gap-3">
            {/* Back to Home */}

            <button
              type="button"
              onClick={() => (window.location.href = "/")}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Home size={16} />

              <span className="hidden sm:inline">Back to Home</span>
            </button>

            {/* Logout */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/5 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-500/10 disabled:opacity-50 dark:border-red-400/20 dark:text-red-300"
            >
              {loggingOut ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <LogOut size={16} />
              )}

              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <section className="mx-auto max-w-6xl px-6 py-10">
        {/* ==================================================
            WELCOME
        ================================================== */}

        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-7 sm:p-9 dark:border-white/10 dark:from-emerald-500/10 dark:to-transparent">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-emerald-600 dark:text-emerald-400">
                Welcome back
              </p>

              <h1 className="mt-2 text-3xl font-bold">
                {user?.name || "Patient"}
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-500">
                Manage your health assessments and keep track of your PranaSetu
                screening history.
              </p>
            </div>

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
              <UserRound size={30} />
            </div>
          </div>
        </div>

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-400/30 bg-red-500/5 px-5 py-4 text-sm text-red-600 dark:border-red-400/20 dark:text-red-300">
            {error}
          </div>
        )}

        {/* ==================================================
            QUICK ACTIONS
        ================================================== */}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {/* Start New Assessment */}

          <button
            type="button"
            onClick={() => (window.location.href = "/assessment")}
            className="group rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-left transition hover:bg-emerald-500/15"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
                <Plus size={22} />
              </div>

              <ArrowRight
                size={20}
                className="text-emerald-500 transition group-hover:translate-x-1 dark:text-emerald-400"
              />
            </div>

            <h2 className="mt-6 text-lg font-semibold">Start New Assessment</h2>

            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-500">
              Tell us about your current symptoms and health information.
            </p>
          </button>

          {/* Assessment History */}

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
              <ClipboardList size={22} />
            </div>

            <h2 className="mt-6 text-lg font-semibold">Assessment History</h2>

            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-500">
              You have completed{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {assessments.length}
              </span>{" "}
              assessment
              {assessments.length !== 1 ? "s" : ""}.
            </p>
          </div>
        </div>

        {/* ==================================================
            RECENT ASSESSMENTS
        ================================================== */}

        <div className="mt-10">
          <div>
            <h2 className="text-xl font-bold">Recent Assessments</h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-600">
              Your recent health screening activity
            </p>
          </div>

          <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]">
            {assessments.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <Activity
                  size={32}
                  className="mx-auto text-slate-600 dark:text-slate-700"
                />

                <p className="mt-4 text-slate-500">No assessments yet.</p>

                <button
                  type="button"
                  onClick={() => (window.location.href = "/assessment")}
                  className="mt-5 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950"
                >
                  Start Your First Assessment
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                {assessments.slice(0, 5).map((assessment) => (
                  <div
                    key={assessment._id}
                    className="p-6 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      {/* ==================================================
                            ASSESSMENT INFO
                        ================================================== */}

                      <div>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                            <Activity size={19} />
                          </div>

                          <div>
                            <span className="font-medium">
                              Health Assessment
                            </span>

                            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-600">
                              <Clock3 size={13} />

                              {formatDate(assessment.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ==================================================
                            SYMPTOMS
                        ================================================== */}

                      <div className="lg:max-w-sm">
                        <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-600">
                          Symptoms
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {assessment.symptoms?.selectedSymptoms?.length ? (
                            assessment.symptoms.selectedSymptoms
                              .slice(0, 4)
                              .map((symptom) => (
                                <span
                                  key={symptom}
                                  className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-500"
                                >
                                  {symptom}
                                </span>
                              ))
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-600">
                              None recorded
                            </span>
                          )}
                        </div>
                      </div>

                      {/* ==================================================
                            DOCTOR REVIEW
                        ================================================== */}

                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-600">
                          Doctor review
                        </p>

                        <span
                          className={`mt-2 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                            assessment.doctorNotes
                              ? "border-blue-400/30 bg-blue-500/10 text-blue-600 dark:text-blue-300"
                              : "border-slate-200 bg-slate-100 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"
                          }`}
                        >
                          {assessment.doctorNotes ? "Reviewed" : "Pending"}
                        </span>
                      </div>

                      {/* ==================================================
                            TRIAGE
                        ================================================== */}

                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-600">
                          Triage
                        </p>

                        <span
                          className={`mt-2 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${getPriorityClasses(
                            assessment.triageLevel,
                          )}`}
                        >
                          {assessment.triageLevel === "low" ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <AlertTriangle size={14} />
                          )}

                          {getPriorityLabel(assessment.triageLevel)}
                        </span>
                      </div>

                      {/* ==================================================
                            VIEW DETAILS
                        ================================================== */}

                      <button
                        type="button"
                        onClick={() =>
                          (window.location.href = `/patient/assessment?id=${assessment._id}`)
                        }
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <FileText size={16} />
                        View Details
                        <ArrowRight size={16} />
                      </button>
                    </div>

                    {/* ==================================================
                          DOCTOR NOTE
                      ================================================== */}

                    {assessment.doctorNotes && (
                      <div className="mt-5 rounded-2xl border border-blue-400/20 bg-blue-500/5 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">
                          Doctor&apos;s latest note
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                          {assessment.doctorNotes}
                        </p>
                      </div>
                    )}

                    {/* ==================================================
                          POSSIBLE CONDITIONS
                      ================================================== */}

                    {assessment.possibleConditions?.length ? (
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-600">
                          Possible health concerns
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {assessment.possibleConditions
                            .slice(0, 3)
                            .map((condition) => (
                              <span
                                key={condition.name}
                                className="rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs text-purple-700 dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-300"
                              >
                                {condition.name}
                              </span>
                            ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ==================================================
            ACCOUNT
        ================================================== */}

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.03]">
          <h2 className="font-semibold">Account</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-600">Name</p>

              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {user?.name}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 dark:text-slate-600">
                Email
              </p>

              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {user?.email}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
