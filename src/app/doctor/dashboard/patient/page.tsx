"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  HeartPulse,
  Loader2,
  MapPin,
  Save,
  Stethoscope,
  UserRound,
} from "lucide-react";

type PossibleCondition = {
  name: string;
  confidence: "low" | "moderate" | "high";
  reason: string;
};

type Assessment = {
  _id: string;
  language?: string;

  doctorNotes?: string;
  doctorNotesUpdatedAt?: string;
  doctorId?: string;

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
  triageReason?: string;
  triageRecommendation?: string;
  triageFactors?: string[];
  possibleConditions?: PossibleCondition[];

  status?: "new" | "reviewed";
  reviewedAt?: string;

  createdAt?: string;
};

export default function PatientDetailsPage() {
  const [assessment, setAssessment] = useState<Assessment | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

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
        setError("No assessment selected.");
        return;
      }

      const response = await fetch(`/api/assessments/${id}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load assessment.");
      }

      setAssessment(data.assessment);
      setNotes(data.assessment.doctorNotes || "");
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load patient assessment.",
      );
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    window.location.href = "/doctor/dashboard";
  }

  function getPriorityLabel(level?: Assessment["triageLevel"]) {
    switch (level) {
      case "emergency":
        return "Emergency";

      case "high":
        return "High Priority";

      case "moderate":
        return "Needs Attention";

      case "low":
        return "Low Priority";

      default:
        return "Unknown";
    }
  }

  function getPriorityClasses(level?: Assessment["triageLevel"]) {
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

  function formatDate(date?: string) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  async function saveNotes() {
    if (!assessment?._id) return;

    try {
      const response = await fetch(`/api/assessments/${assessment._id}/notes`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save notes.");
      }

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error(error);

      alert(error instanceof Error ? error.message : "Failed to save notes.");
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

          <p className="mt-4 text-sm text-slate-500">
            Loading patient assessment...
          </p>
        </div>
      </main>
    );
  }

  if (error || !assessment) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
        <header className="border-b border-slate-200 dark:border-white/10">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
            <button
              type="button"
              onClick={goBack}
              className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-white"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <div className="font-semibold">PranaSetu</div>
          </div>
        </header>

        <section className="mx-auto max-w-2xl px-6 py-20 text-center">
          <AlertTriangle size={40} className="mx-auto text-amber-400" />

          <h1 className="mt-6 text-2xl font-bold">Unable to load assessment</h1>

          <p className="mt-3 text-sm text-slate-500">
            {error || "Assessment not found."}
          </p>

          <button
            type="button"
            onClick={goBack}
            className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950"
          >
            Back to Dashboard
          </button>
        </section>
      </main>
    );
  }

  const patientName = assessment.patient?.name || "Unknown Patient";

  const symptoms = assessment.symptoms?.selectedSymptoms || [];

  const vitals = assessment.vitals;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={goBack}
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <span className="font-semibold">PranaSetu</span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        {/* Patient heading */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-xl font-bold text-emerald-400">
              {patientName.charAt(0).toUpperCase()}
            </div>

            <div>
              <p className="text-sm text-emerald-400">Patient Assessment</p>

              <h1 className="mt-1 text-3xl font-bold">{patientName}</h1>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                <span>Age: {assessment.patient?.age || "N/A"}</span>

                <span>{assessment.patient?.gender || "N/A"}</span>

                <span className="flex items-center gap-1">
                  <MapPin size={14} />

                  {assessment.patient?.location || "N/A"}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${getPriorityClasses(
              assessment.triageLevel,
            )}`}
          >
            {assessment.triageLevel === "low" ? (
              <CheckCircle2 size={17} />
            ) : (
              <AlertTriangle size={17} />
            )}

            {getPriorityLabel(assessment.triageLevel)}
          </div>
        </div>

        {/* Submitted */}
        <div className="mt-6 flex items-center gap-2 text-xs text-slate-600">
          <Clock3 size={14} />
          Submitted {formatDate(assessment.createdAt)}
        </div>

        {/* Symptoms + Triage */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Symptoms */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                <Stethoscope size={21} />
              </div>

              <h2 className="font-semibold">Symptoms</h2>
            </div>

            {symptoms.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {symptoms.map((symptom) => (
                  <span
                    key={symptom}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-600">
                No symptoms recorded.
              </p>
            )}

            {assessment.symptoms?.description && (
              <div className="mt-6 border-t border-slate-200 dark:border-white/10 pt-5">
                <p className="text-xs uppercase tracking-wider text-slate-600">
                  Patient description
                </p>

                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {assessment.symptoms.description}
                </p>
              </div>
            )}
          </div>

          {/* Triage */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                <Activity size={21} />
              </div>

              <h2 className="font-semibold">Initial Assessment</h2>
            </div>

            <div
              className={`mt-6 rounded-2xl border p-5 ${getPriorityClasses(
                assessment.triageLevel,
              )}`}
            >
              <p className="text-xs uppercase tracking-wider opacity-60">
                Priority
              </p>

              <p className="mt-2 text-xl font-bold">
                {getPriorityLabel(assessment.triageLevel)}
              </p>
            </div>

            <p className="mt-5 text-xs leading-5 text-slate-600">
              This is an initial screening priority and does not replace
              professional clinical judgment.
            </p>
          </div>
        </div>

        {/* Vitals */}
        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <HeartPulse size={21} />
            </div>

            <div>
              <h2 className="font-semibold">Vital Signs</h2>

              <p className="mt-1 text-xs text-slate-600">
                Patient-provided measurements
              </p>
            </div>
          </div>

          {!vitals || vitals.skipped ? (
            <div className="mt-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 p-5 text-sm text-slate-500">
              Vitals were not provided.
            </div>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <VitalCard
                label="Heart Rate"
                value={vitals.heartRate ? `${vitals.heartRate} bpm` : "N/A"}
              />

              <VitalCard
                label="SpO₂"
                value={vitals.spo2 ? `${vitals.spo2}%` : "N/A"}
              />

              <VitalCard
                label="Temperature"
                value={vitals.temperature ? `${vitals.temperature}°F` : "N/A"}
              />

              <VitalCard
                label="Blood Pressure"
                value={
                  vitals.systolic && vitals.diastolic
                    ? `${vitals.systolic}/${vitals.diastolic} mmHg`
                    : "N/A"
                }
              />
            </div>
          )}
        </div>

        {/* Possible health concerns */}
        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500 dark:text-purple-400">
              <Stethoscope size={21} />
            </div>
            <div>
              <h2 className="font-semibold">AI-assisted possible health concerns</h2>
              <p className="mt-1 text-xs text-slate-500">
                Screening possibilities to support professional review
              </p>
            </div>
          </div>

          {assessment.possibleConditions?.length ? (
            <div className="mt-6 space-y-4">
              {assessment.possibleConditions.map((condition, index) => (
                <div
                  key={`${condition.name}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="font-semibold">{condition.name}</h3>
                    <span className="w-fit rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1 text-xs text-purple-600 dark:text-purple-300">
                      {condition.confidence} confidence
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {condition.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">
              No specific possible health concern was identified from the available information.
            </p>
          )}

          {assessment.triageReason && (
            <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-500/5 p-5">
              <p className="text-xs uppercase tracking-wider text-amber-600 dark:text-amber-300">
                Triage rationale
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                {assessment.triageReason}
              </p>
            </div>
          )}

          {assessment.triageRecommendation && (
            <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5">
              <p className="text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                Screening recommendation
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                {assessment.triageRecommendation}
              </p>
            </div>
          )}
        </div>

        {/* Doctor Notes */}
        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold">Doctor Notes</h2>

              <p className="mt-1 text-xs text-slate-600">
                Add notes for this patient
              </p>
            </div>
          </div>

          <textarea
            value={notes}
            onChange={(event) => {
              setNotes(event.target.value);
              setSaved(false);
            }}
            placeholder="Enter clinical observations, follow-up instructions, or other notes..."
            rows={6}
            className="mt-6 w-full resize-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 p-4 text-sm leading-6 text-white outline-none placeholder:text-slate-700 focus:border-blue-400/40"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={saveNotes}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-400"
            >
              <Save size={17} />
              Save Notes
            </button>

            {saved && (
              <div className="flex items-center justify-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 size={17} />
                Notes saved
              </div>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-5 py-4 text-xs leading-5 text-slate-600">
          PranaSetu provides an initial screening summary to support healthcare
          professionals. It does not replace professional medical diagnosis or
          clinical judgment.
        </div>
      </section>
    </main>
  );
}

function VitalCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 p-5">
      <p className="text-xs text-slate-600">{label}</p>

      <p className="mt-2 text-lg font-semibold text-slate-200">{value}</p>
    </div>
  );
}
