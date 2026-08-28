"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  Stethoscope,
  Thermometer,
  HeartPulse,
  Wind,
} from "lucide-react";

type Assessment = {
  _id: string;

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

  triageLevel?: string;

  status?: "new" | "reviewed";

  doctorNotes?: string;

  doctorNotesUpdatedAt?: string;

  createdAt?: string;
};

export default function PatientAssessmentPage() {
  const [assessment, setAssessment] = useState<Assessment | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    loadAssessment();
  }, []);

  async function loadAssessment() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams(window.location.search);

      const id = params.get("id");

      if (!id) {
        throw new Error("Assessment ID is missing.");
      }

      const response = await fetch(`/api/assessments/${id}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load assessment.");
      }

      setAssessment(data.assessment);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error ? error.message : "Unable to load assessment.",
      );
    } finally {
      setLoading(false);
    }
  }

  function formatDate(date?: string) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getTriageLabel(level?: string) {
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
        return "Not available";
    }
  }

  function getTriageClasses(level?: string) {
    switch (level) {
      case "emergency":
        return "border-red-400/30 bg-red-500/10 text-red-300";

      case "high":
        return "border-orange-400/30 bg-orange-500/10 text-orange-300";

      case "moderate":
        return "border-amber-400/30 bg-amber-500/10 text-amber-300";

      case "low":
        return "border-emerald-400/30 bg-emerald-500/10 text-emerald-300";

      default:
        return "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-400";
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
        <div className="text-center">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-emerald-400"
          />

          <p className="mt-4 text-sm text-slate-500">Loading assessment...</p>
        </div>
      </main>
    );
  }

  if (error || !assessment) {
    return (
      <main className="min-h-screen bg-slate-100 dark:bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto max-w-3xl">
          <button
            type="button"
            onClick={() => (window.location.href = "/patient/dashboard")}
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <div className="mt-10 rounded-3xl border border-red-400/20 bg-red-500/5 p-8 text-center">
            <AlertTriangle size={36} className="mx-auto text-red-400" />

            <h1 className="mt-4 text-xl font-bold">
              Unable to load assessment
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {error || "Assessment not found."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}

      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() => (window.location.href = "/patient/dashboard")}
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-bold">PranaSetu</p>

              <p className="text-xs text-slate-600">Assessment Report</p>
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        {/* Title */}

        <div>
          <p className="text-sm font-medium text-emerald-400">
            Health Assessment
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Assessment Report
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <Clock3 size={15} />
              {formatDate(assessment.createdAt)}
            </span>

            <span>ID: {assessment._id.slice(-8)}</span>
          </div>
        </div>

        {/* Triage */}

        <div className="mt-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-600">
                Triage Level
              </p>

              <h2 className="mt-2 text-xl font-bold">Assessment Priority</h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                This result is based on the information provided during your
                assessment.
              </p>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-semibold ${getTriageClasses(
                assessment.triageLevel,
              )}`}
            >
              {assessment.triageLevel === "low" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertTriangle size={18} />
              )}

              {getTriageLabel(assessment.triageLevel)}
            </span>
          </div>
        </div>

        {/* Patient Information */}

        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <FileText size={20} />
            </div>

            <div>
              <h2 className="font-semibold">Patient Information</h2>

              <p className="text-xs text-slate-600">
                Information submitted during the assessment
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem
              label="Name"
              value={assessment.patient?.name || "Not provided"}
            />

            <InfoItem
              label="Age"
              value={assessment.patient?.age || "Not provided"}
            />

            <InfoItem
              label="Gender"
              value={assessment.patient?.gender || "Not provided"}
            />

            <div>
              <p className="text-xs text-slate-600">Location</p>

              <p className="mt-2 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <MapPin size={14} className="text-slate-600" />

                {assessment.patient?.location || "Not provided"}
              </p>
            </div>
          </div>
        </div>

        {/* Symptoms */}

        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <Activity size={20} />
            </div>

            <div>
              <h2 className="font-semibold">Symptoms</h2>

              <p className="text-xs text-slate-600">Symptoms reported by you</p>
            </div>
          </div>

          <div className="mt-6">
            {assessment.symptoms?.selectedSymptoms?.length ? (
              <div className="flex flex-wrap gap-2">
                {assessment.symptoms.selectedSymptoms.map((symptom) => (
                  <span
                    key={symptom}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600">No symptoms selected.</p>
            )}

            {assessment.symptoms?.description && (
              <div className="mt-5 rounded-2xl border border-white/5 bg-slate-100 dark:bg-slate-950/60 p-4">
                <p className="text-xs uppercase tracking-wider text-slate-600">
                  Description
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {assessment.symptoms.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Vitals */}

        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <HeartPulse size={20} />
            </div>

            <div>
              <h2 className="font-semibold">Vital Signs</h2>

              <p className="text-xs text-slate-600">
                Measurements recorded during the assessment
              </p>
            </div>
          </div>

          {assessment.vitals?.skipped ? (
            <div className="mt-6 rounded-2xl border border-white/5 bg-slate-100 dark:bg-slate-950/60 p-5">
              <p className="text-sm text-slate-500">
                Vital measurements were skipped for this assessment.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <VitalCard
                icon={<HeartPulse size={18} />}
                label="Heart Rate"
                value={
                  assessment.vitals?.heartRate
                    ? `${assessment.vitals.heartRate} bpm`
                    : "Not recorded"
                }
              />

              <VitalCard
                icon={<Wind size={18} />}
                label="SpO₂"
                value={
                  assessment.vitals?.spo2
                    ? `${assessment.vitals.spo2}%`
                    : "Not recorded"
                }
              />

              <VitalCard
                icon={<Thermometer size={18} />}
                label="Temperature"
                value={
                  assessment.vitals?.temperature
                    ? `${assessment.vitals.temperature} °F`
                    : "Not recorded"
                }
              />

              <VitalCard
                icon={<Activity size={18} />}
                label="Blood Pressure"
                value={
                  assessment.vitals?.systolic && assessment.vitals?.diastolic
                    ? `${assessment.vitals.systolic}/${assessment.vitals.diastolic} mmHg`
                    : "Not recorded"
                }
              />
            </div>
          )}
        </div>

        {/* Doctor Notes */}

        {assessment.doctorNotes && (
          <div className="mt-6 rounded-3xl border border-blue-400/20 bg-blue-500/5 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <Stethoscope size={20} />
              </div>

              <div>
                <h2 className="font-semibold">Doctor's Notes</h2>

                <p className="text-xs text-slate-600">
                  Notes added after your assessment was reviewed
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-white/5 bg-slate-100 dark:bg-slate-950/60 p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-300">
                {assessment.doctorNotes}
              </p>

              {assessment.doctorNotesUpdatedAt && (
                <p className="mt-4 text-xs text-slate-600">
                  Updated {formatDate(assessment.doctorNotesUpdatedAt)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Disclaimer */}

        <div className="mt-8 rounded-2xl border border-amber-400/10 bg-amber-500/5 p-5">
          <p className="text-xs leading-6 text-slate-500">
            <span className="font-semibold text-amber-300">Important:</span>{" "}
            This assessment is intended to support health screening and triage.
            It is not a medical diagnosis. If you experience a medical
            emergency, seek appropriate professional care immediately.
          </p>
        </div>

        {/* Bottom button */}

        <div className="mt-8">
          <button
            type="button"
            onClick={() => (window.location.href = "/patient/dashboard")}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <ArrowLeft size={17} />
            Back to Patient Dashboard
          </button>
        </div>
      </section>
    </main>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-600">{label}</p>

      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{value}</p>
    </div>
  );
}

function VitalCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-slate-100 dark:bg-slate-950/60 p-5">
      <div className="flex items-center gap-2 text-slate-600">
        {icon}

        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>

      <p className="mt-4 text-lg font-semibold text-slate-200">{value}</p>
    </div>
  );
}
