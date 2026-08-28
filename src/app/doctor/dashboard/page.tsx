"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Home,
  Loader2,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";

type Assessment = {
  _id: string;

  status?: "new" | "reviewed";
  reviewedAt?: string;
  reviewedBy?: string;

  language?: string;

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

  triageLevel?: "low" | "moderate" | "high" | "emergency";

  createdAt?: string;
};

export default function DoctorDashboard() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("all");

  const [loggingOut, setLoggingOut] = useState(false);

  // ======================================================
  // FETCH ASSESSMENTS
  // ======================================================

  async function fetchAssessments() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/assessments", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load assessments");
      }

      setAssessments(data.assessments || []);
    } catch (err) {
      console.error(err);

      setError("Unable to load assessments. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ======================================================
  // LOGOUT
  // ======================================================

  async function handleLogout() {
    try {
      setLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      window.location.href = "/doctor/login";
    } catch (error) {
      console.error("Logout error:", error);

      setLoggingOut(false);

      alert("Unable to logout. Please try again.");
    }
  }

  // ======================================================
  // LOAD
  // ======================================================

  useEffect(() => {
    fetchAssessments();
  }, []);

  // ======================================================
  // STATISTICS
  // ======================================================

  const counts = useMemo(() => {
    return {
      total: assessments.length,

      emergency: assessments.filter((a) => a.triageLevel === "emergency")
        .length,

      high: assessments.filter((a) => a.triageLevel === "high").length,

      moderate: assessments.filter((a) => a.triageLevel === "moderate").length,

      low: assessments.filter((a) => a.triageLevel === "low").length,

      new: assessments.filter((a) => a.status !== "reviewed").length,

      reviewed: assessments.filter((a) => a.status === "reviewed").length,
    };
  }, [assessments]);

  // ======================================================
  // FILTER
  // ======================================================

  const filteredAssessments = useMemo(() => {
    const query = search.toLowerCase().trim();

    return assessments.filter((assessment) => {
      const patientName = assessment.patient?.name?.toLowerCase() || "";

      const location = assessment.patient?.location?.toLowerCase() || "";

      const symptoms =
        assessment.symptoms?.selectedSymptoms?.join(" ").toLowerCase() || "";

      const matchesSearch =
        !query ||
        patientName.includes(query) ||
        location.includes(query) ||
        symptoms.includes(query);

      const matchesFilter =
        filter === "all" || assessment.triageLevel === filter;

      return matchesSearch && matchesFilter;
    });
  }, [assessments, search, filter]);

  // ======================================================
  // DATE
  // ======================================================

  function formatDate(date?: string) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  // ======================================================
  // PRIORITY LABEL
  // ======================================================

  function getPriorityLabel(level?: Assessment["triageLevel"]) {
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

  // ======================================================
  // PRIORITY CLASSES
  // ======================================================

  function getPriorityClasses(level?: Assessment["triageLevel"]) {
    switch (level) {
      case "emergency":
        return "border-red-400/30 bg-red-500/10 text-red-600 dark:text-red-300";

      case "high":
        return "border-orange-400/30 bg-orange-500/10 text-orange-600 dark:text-orange-300";

      case "moderate":
        return "border-amber-400/30 bg-amber-500/10 text-amber-600 dark:text-amber-300";

      case "low":
        return "border-emerald-400/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300";

      default:
        return "border-slate-200 bg-slate-100 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400";
    }
  }

  // ======================================================
  // STATUS CLASSES
  // ======================================================

  function getStatusClasses(status?: Assessment["status"]) {
    if (status === "reviewed") {
      return "border-blue-400/30 bg-blue-500/10 text-blue-600 dark:border-blue-400/20 dark:text-blue-300";
    }

    return "border-amber-400/30 bg-amber-500/10 text-amber-600 dark:border-amber-400/20 dark:text-amber-300";
  }

  // ======================================================
  // UI
  // ======================================================

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="border-b border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          {/* Logo */}

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <div>
              <h1 className="font-bold">PranaSetu</h1>

              <p className="text-xs text-slate-500 dark:text-slate-500">
                Healthcare Dashboard
              </p>
            </div>
          </div>

          {/* Header Actions */}

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">
              Doctor / Health Worker
            </span>

            {/* ============================================
                BACK TO HOME
            ============================================ */}

            <button
              type="button"
              onClick={() => (window.location.href = "/")}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              title="Back to Home"
            >
              <Home size={16} />

              <span className="hidden sm:inline">Back to Home</span>
            </button>

            {/* ============================================
                REFRESH
            ============================================ */}

            <button
              type="button"
              onClick={fetchAssessments}
              disabled={loggingOut}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>

            {/* ============================================
                LOGOUT
            ============================================ */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/5 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-400/20 dark:text-red-300"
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
          MAIN
      ================================================== */}

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* TITLE */}

        <div>
          <p className="text-sm font-medium text-emerald-500 dark:text-emerald-400">
            Overview
          </p>

          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
            Doctor Dashboard
          </h2>

          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-500">
            Review patient assessments submitted through PranaSetu.
          </p>
        </div>

        {/* ==================================================
            LOADING
        ================================================== */}

        {loading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <Loader2
                size={38}
                className="mx-auto animate-spin text-emerald-500 dark:text-emerald-400"
              />

              <p className="mt-4 text-sm text-slate-500">
                Loading assessments...
              </p>
            </div>
          </div>
        ) : error ? (
          /* ==================================================
             ERROR
          ================================================== */

          <div className="mt-10 rounded-3xl border border-red-400/30 bg-red-500/5 p-8 text-center dark:border-red-400/20">
            <AlertTriangle
              size={32}
              className="mx-auto text-red-500 dark:text-red-400"
            />

            <p className="mt-4 text-red-600 dark:text-red-300">{error}</p>

            <button
              type="button"
              onClick={fetchAssessments}
              className="mt-5 rounded-xl bg-red-500/10 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-500/20 dark:text-red-300"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* ==================================================
                STATISTICS
            ================================================== */}

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
              <StatCard
                icon={<Users size={21} />}
                label="Total"
                value={counts.total}
                iconClass="text-blue-500 bg-blue-500/10 dark:text-blue-400"
              />

              <StatCard
                icon={<AlertTriangle size={21} />}
                label="New"
                value={counts.new}
                iconClass="text-amber-500 bg-amber-500/10 dark:text-amber-400"
              />

              <StatCard
                icon={<CheckCircle2 size={21} />}
                label="Reviewed"
                value={counts.reviewed}
                iconClass="text-blue-500 bg-blue-500/10 dark:text-blue-400"
              />

              <StatCard
                icon={<ShieldAlert size={21} />}
                label="Emergency"
                value={counts.emergency}
                iconClass="text-red-500 bg-red-500/10 dark:text-red-400"
              />

              <StatCard
                icon={<AlertTriangle size={21} />}
                label="High"
                value={counts.high}
                iconClass="text-orange-500 bg-orange-500/10 dark:text-orange-400"
              />

              <StatCard
                icon={<Activity size={21} />}
                label="Moderate"
                value={counts.moderate}
                iconClass="text-amber-500 bg-amber-500/10 dark:text-amber-400"
              />

              <StatCard
                icon={<CheckCircle2 size={21} />}
                label="Low"
                value={counts.low}
                iconClass="text-emerald-500 bg-emerald-500/10 dark:text-emerald-400"
              />
            </div>

            {/* ==================================================
                SEARCH + FILTER
            ================================================== */}

            <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search patient, location, symptoms..."
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-600 focus:border-emerald-400/40 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-600"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto">
                {[
                  ["all", "All"],
                  ["emergency", "Emergency"],
                  ["high", "High"],
                  ["moderate", "Moderate"],
                  ["low", "Low"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      filter === value
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* ==================================================
                PATIENT LIST
            ================================================== */}

            <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]">
              <div className="border-b border-slate-200 px-6 py-5 dark:border-white/10">
                <h3 className="font-semibold">Patient Assessments</h3>

                <p className="mt-1 text-sm text-slate-500">
                  {filteredAssessments.length} assessment
                  {filteredAssessments.length !== 1 ? "s" : ""} found
                </p>
              </div>

              {filteredAssessments.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <Search
                    size={32}
                    className="mx-auto text-slate-600 dark:text-slate-700"
                  />

                  <p className="mt-4 text-slate-500">No assessments found.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredAssessments.map((assessment) => (
                    <div
                      key={assessment._id}
                      className="p-6 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    >
                      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                        {/* ==================================================
                              PATIENT
                          ================================================== */}

                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 font-bold text-emerald-500 dark:text-emerald-400">
                            {(assessment.patient?.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <h4 className="font-semibold">
                              {assessment.patient?.name || "Unknown patient"}
                            </h4>

                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                              <span>
                                Age: {assessment.patient?.age || "N/A"}
                              </span>

                              <span>{assessment.patient?.gender || "N/A"}</span>

                              <span className="flex items-center gap-1">
                                <MapPin size={12} />

                                {assessment.patient?.location || "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* ==================================================
                              SYMPTOMS
                          ================================================== */}

                        <div className="min-w-0 xl:max-w-xs">
                          <p className="text-xs uppercase tracking-wider text-slate-500">
                            Symptoms
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            {assessment.symptoms?.selectedSymptoms?.length ? (
                              assessment.symptoms.selectedSymptoms.map(
                                (symptom) => (
                                  <span
                                    key={symptom}
                                    className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-400"
                                  >
                                    {symptom}
                                  </span>
                                ),
                              )
                            ) : (
                              <span className="text-sm text-slate-500">
                                None recorded
                              </span>
                            )}
                          </div>
                        </div>

                        {/* ==================================================
                              PRIORITY
                          ================================================== */}

                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-500">
                            Priority
                          </p>

                          <span
                            className={`mt-2 inline-flex rounded-xl border px-3 py-1.5 text-xs font-semibold ${getPriorityClasses(
                              assessment.triageLevel,
                            )}`}
                          >
                            {getPriorityLabel(assessment.triageLevel)}
                          </span>
                        </div>

                        {/* ==================================================
                              STATUS
                          ================================================== */}

                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-500">
                            Status
                          </p>

                          <span
                            className={`mt-2 inline-flex rounded-xl border px-3 py-1.5 text-xs font-semibold ${getStatusClasses(
                              assessment.status,
                            )}`}
                          >
                            {assessment.status === "reviewed"
                              ? "Reviewed"
                              : "New"}
                          </span>
                        </div>

                        {/* ==================================================
                              TIME
                          ================================================== */}

                        <div>
                          <p className="flex items-center gap-1 text-xs uppercase tracking-wider text-slate-500">
                            <Clock3 size={12} />
                            Submitted
                          </p>

                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            {formatDate(assessment.createdAt)}
                          </p>
                        </div>

                        {/* ==================================================
                              DETAILS
                          ================================================== */}

                        <button
                          type="button"
                          onClick={() => {
                            window.location.href = `/doctor/dashboard/patient?id=${assessment._id}`;
                          }}
                          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          View Details
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

// ======================================================
// STAT CARD
// ======================================================

function StatCard({
  icon,
  label,
  value,
  iconClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  iconClass: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
      >
        {icon}
      </div>

      <p className="mt-5 text-sm text-slate-500">{label}</p>

      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}
