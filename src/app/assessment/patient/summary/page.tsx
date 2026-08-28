"use client";

import { useEffect, useState } from "react";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  HeartPulse,
  Loader2,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";

import Link from "next/link";

type TriageLevel = "low" | "moderate" | "high" | "emergency";

type Confidence = "low" | "moderate" | "high";

type PossibleCondition = {
  name: string;
  confidence: Confidence;
  reason: string;
};

type TriageResult = {
  triageLevel: TriageLevel;
  reason: string;
  recommendation: string;
  factors: string[];
  possibleConditions: PossibleCondition[];
  source: "safety-rules" | "ai" | "safety-rules+ai";
};

type PatientData = {
  name: string;
  age: string;
  gender: string;
  location: string;
};

type SymptomsData = {
  selectedSymptoms: string[];
  description: string;
};

type VitalsData = {
  skipped?: boolean;
  heartRate?: string;
  spo2?: string;
  temperature?: string;
  systolic?: string;
  diastolic?: string;
  systolicBP?: string;
  diastolicBP?: string;
  source?: string;
};

export default function SummaryPage() {
  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [patient, setPatient] = useState<PatientData>({
    name: "",
    age: "",
    gender: "",
    location: "",
  });

  const [symptoms, setSymptoms] = useState<SymptomsData>({
    selectedSymptoms: [],
    description: "",
  });

  const [vitals, setVitals] = useState<VitalsData>({
    skipped: true,
  });

  const [triage, setTriage] = useState<TriageResult | null>(null);

  useEffect(() => {
    loadAssessment();
  }, []);

  async function loadAssessment() {
    try {
      setLoading(true);
      setError("");

      // --------------------------------------------
      // PATIENT
      // --------------------------------------------

      const savedPatient: PatientData = {
        name: sessionStorage.getItem("pranaSetuPatientName") || "",

        age: sessionStorage.getItem("pranaSetuPatientAge") || "",

        gender: sessionStorage.getItem("pranaSetuPatientGender") || "",

        location: sessionStorage.getItem("pranaSetuPatientLocation") || "",
      };

      // --------------------------------------------
      // SYMPTOMS
      // --------------------------------------------

      const savedSymptoms = sessionStorage.getItem("pranaSetuSymptoms");

      const parsedSymptoms: SymptomsData = savedSymptoms
        ? JSON.parse(savedSymptoms)
        : {
            selectedSymptoms: [],
            description: "",
          };

      // --------------------------------------------
      // VITALS
      // --------------------------------------------

      const savedVitals = sessionStorage.getItem("pranaSetuVitals");

      const parsedVitals: VitalsData = savedVitals
        ? JSON.parse(savedVitals)
        : {
            skipped: true,
          };

      setPatient(savedPatient);

      setSymptoms(parsedSymptoms);

      setVitals(parsedVitals);

      // --------------------------------------------
      // AI TRIAGE
      // --------------------------------------------

      const response = await fetch("/api/triage", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          patient: savedPatient,

          symptoms: parsedSymptoms,

          vitals: parsedVitals,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to calculate triage.");
      }

      const result = data.triage as TriageResult;

      setTriage(result);

      // Save triage result
      // for the report.

      sessionStorage.setItem("pranaSetuTriageLevel", result.triageLevel);

      sessionStorage.setItem("pranaSetuTriage", JSON.stringify(result));
    } catch (error) {
      console.error("Assessment error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to calculate assessment.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ====================================================
  // SAVE ASSESSMENT
  // ====================================================

  async function submitAssessment() {
    if (!triage) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const language = sessionStorage.getItem("pranaSetuLanguage") || "en";

      const response = await fetch("/api/assessments", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          patient,
          symptoms,
          vitals,

          triageLevel: triage.triageLevel,

          triageReason: triage.reason,

          triageRecommendation: triage.recommendation,

          triageFactors: triage.factors,

          possibleConditions: triage.possibleConditions,

          triageSource: triage.source,

          language,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save assessment.");
      }

      if (data.assessmentId) {
        sessionStorage.setItem("pranaSetuAssessmentId", data.assessmentId);
      }

      window.location.href = "/assessment/patient/report";
    } catch (error) {
      console.error("Assessment save error:", error);

      setError(
        error instanceof Error ? error.message : "Unable to save assessment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ====================================================
  // TRIAGE LABEL
  // ====================================================

  function getLevelLabel(level: TriageLevel) {
    switch (level) {
      case "emergency":
        return "Emergency";

      case "high":
        return "High Priority";

      case "moderate":
        return "Needs Attention";

      default:
        return "Low Priority";
    }
  }

  function getLevelClasses(level: TriageLevel) {
    switch (level) {
      case "emergency":
        return "border-red-400/30 bg-red-500/10 text-red-300";

      case "high":
        return "border-orange-400/30 bg-orange-500/10 text-orange-300";

      case "moderate":
        return "border-amber-400/30 bg-amber-500/10 text-amber-300";

      default:
        return "border-emerald-400/30 bg-emerald-500/10 text-emerald-300";
    }
  }

  function getConfidenceClass(confidence: Confidence) {
    switch (confidence) {
      case "high":
        return "bg-red-500/10 text-red-300 border-red-400/20";

      case "moderate":
        return "bg-amber-500/10 text-amber-300 border-amber-400/20";

      default:
        return "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10";
    }
  }

  function getLevelIcon(level: TriageLevel) {
    if (level === "low") {
      return <CheckCircle2 size={24} />;
    }

    if (level === "emergency") {
      return <ShieldAlert size={24} />;
    }

    return <AlertTriangle size={24} />;
  }

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
        <div className="max-w-md px-6 text-center">
          <Loader2
            size={42}
            className="mx-auto animate-spin text-emerald-400"
          />

          <h1 className="mt-6 text-2xl font-bold">Analyzing your symptoms</h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Our triage system is reviewing your symptoms and available vital
            signs.
          </p>
        </div>
      </main>
    );
  }

  // ====================================================
  // ERROR
  // ====================================================

  if (error || !triage) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 dark:bg-slate-950 px-6 text-white">
        <div className="w-full max-w-md rounded-3xl border border-red-400/20 bg-red-500/5 p-8 text-center">
          <AlertTriangle size={42} className="mx-auto text-red-400" />

          <h1 className="mt-5 text-2xl font-bold">Analysis unavailable</h1>

          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{error}</p>

          <button
            type="button"
            onClick={loadAssessment}
            className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* HEADER */}

      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link
            href="/assessment/patient/vitals"
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-white"
          >
            <ArrowLeft size={18} />
            Back
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <span className="font-semibold">Prana-setu</span>
          </div>
        </div>
      </header>

      {/* PROGRESS */}

      <div className="mx-auto max-w-4xl px-6 pt-8">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="text-emerald-400">01</span>

          <span className="text-emerald-400">02</span>

          <span className="text-emerald-400">03</span>

          <span className="text-emerald-400">04</span>

          <span className="text-emerald-400">05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full bg-emerald-500" />
        </div>
      </div>

      {/* CONTENT */}

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <Stethoscope size={30} />
          </div>

          <p className="mt-6 text-sm font-medium text-emerald-400">
            AI-Assisted Assessment
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-5xl">
            Assessment results
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-600 dark:text-slate-400">
            We analyzed the symptoms and available vital signs to identify
            possible health concerns and urgency.
          </p>
        </div>

        {/* ================================================= */}
        {/* POSSIBLE CONDITIONS */}
        {/* ================================================= */}

        <div className="mt-10 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
              <Stethoscope size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold">Possible health concerns</h2>

              <p className="text-sm text-slate-500">
                Based on the symptoms provided
              </p>
            </div>
          </div>

          {triage.possibleConditions.length > 0 ? (
            <div className="mt-6 space-y-4">
              {triage.possibleConditions.map((condition, index) => (
                <div
                  key={`${condition.name}-${index}`}
                  className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="font-semibold">{condition.name}</h3>

                    <span
                      className={`w-fit rounded-full border px-3 py-1 text-xs font-medium ${getConfidenceClass(
                        condition.confidence,
                      )}`}
                    >
                      {condition.confidence.charAt(0).toUpperCase() +
                        condition.confidence.slice(1)}{" "}
                      confidence
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {condition.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-5">
              <p className="text-sm leading-6 text-slate-500">
                The available symptoms are not sufficient to identify a specific
                possible health concern.
              </p>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-yellow-400/10 bg-yellow-500/5 p-4">
            <p className="text-xs leading-5 text-slate-500">
              These are possible health concerns, not confirmed diagnoses. A
              qualified healthcare professional should evaluate the patient
              before making a diagnosis.
            </p>
          </div>
        </div>

        {/* ================================================= */}
        {/* TRIAGE */}
        {/* ================================================= */}

        <div
          className={`mt-6 rounded-3xl border p-6 sm:p-8 ${getLevelClasses(
            triage.triageLevel,
          )}`}
        >
          <div className="flex flex-col items-center text-center">
            {getLevelIcon(triage.triageLevel)}

            <p className="mt-4 text-xs uppercase tracking-[0.2em] opacity-70">
              Triage Level
            </p>

            <h2 className="mt-2 text-4xl font-bold">
              {getLevelLabel(triage.triageLevel)}
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7">{triage.reason}</p>
          </div>

          <div className="mt-7 rounded-2xl bg-black/10 p-5">
            <p className="text-xs uppercase tracking-wider opacity-60">
              Recommendation
            </p>

            <p className="mt-2 text-sm leading-6">{triage.recommendation}</p>
          </div>

          {triage.factors.length > 0 && (
            <div className="mt-6">
              <p className="text-xs uppercase tracking-wider opacity-60">
                Factors considered
              </p>

              <ul className="mt-3 space-y-2">
                {triage.factors.map((factor, index) => (
                  <li key={`${factor}-${index}`} className="text-sm">
                    • {factor}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ================================================= */}
        {/* PATIENT INFORMATION */}
        {/* ================================================= */}

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6">
            <h2 className="font-semibold">Patient Information</h2>

            <div className="mt-5 space-y-4 text-sm">
              <InfoRow label="Name" value={patient.name || "Not provided"} />

              <InfoRow
                label="Age"
                value={patient.age ? `${patient.age} years` : "Not provided"}
              />

              <InfoRow
                label="Gender"
                value={patient.gender || "Not provided"}
              />

              <InfoRow
                label="Location"
                value={patient.location || "Not provided"}
              />
            </div>
          </div>

          {/* SYMPTOMS */}

          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6">
            <h2 className="font-semibold">Reported Symptoms</h2>

            {symptoms.selectedSymptoms.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {symptoms.selectedSymptoms.map((symptom) => (
                  <span
                    key={symptom}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-slate-600">
                No selected symptoms.
              </p>
            )}

            {symptoms.description && (
              <div className="mt-5 border-t border-slate-200 dark:border-white/10 pt-5">
                <p className="text-xs uppercase tracking-wider text-slate-600">
                  Description
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {symptoms.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ================================================= */}
        {/* VITALS */}
        {/* ================================================= */}

        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-6">
          <div className="flex items-center gap-3">
            <HeartPulse size={20} className="text-blue-400" />

            <h2 className="font-semibold">Vital Signs</h2>
          </div>

          {vitals.skipped ? (
            <p className="mt-5 text-sm text-slate-500">
              Vitals were not provided.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <Vital
                label="Heart Rate"
                value={vitals.heartRate || "N/A"}
                unit="BPM"
              />

              <Vital label="SpO₂" value={vitals.spo2 || "N/A"} unit="%" />

              <Vital
                label="Temperature"
                value={vitals.temperature || "N/A"}
                unit="°F"
              />

              <Vital
                label="Blood Pressure"
                value={
                  vitals.systolicBP && vitals.diastolicBP
                    ? `${vitals.systolicBP}/${vitals.diastolicBP}`
                    : "N/A"
                }
                unit="mmHg"
              />

              <Vital
                label="Source"
                value={
                  vitals.source === "camera"
                    ? "rPPG"
                    : vitals.source === "device"
                      ? "Device"
                      : "Manual"
                }
                unit=""
              />
            </div>
          )}
        </div>

        {/* SOURCE */}

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-600">
          <Clock3 size={14} />
          Analysis:{" "}
          {triage.source === "safety-rules+ai"
            ? "Safety rules + AI"
            : "Safety rules"}
        </div>

        {/* SUBMIT */}

        <button
          type="button"
          disabled={submitting}
          onClick={submitAssessment}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Saving assessment...
            </>
          ) : (
            <>
              Continue to Report
              <ArrowRight size={18} />
            </>
          )}
        </button>

        {/* DISCLAIMER */}

        <div className="mt-6 rounded-2xl border border-yellow-400/10 bg-yellow-500/5 p-5 text-center text-xs leading-6 text-slate-500">
          AI-assisted screening only. Possible conditions are not confirmed
          diagnoses and should not replace professional medical evaluation.
        </div>
      </section>
    </main>
  );
}

// ======================================================
// COMPONENTS
// ======================================================

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
      <span className="text-slate-600">{label}</span>

      <span className="text-right text-slate-700 dark:text-slate-300">{value}</span>
    </div>
  );
}

function Vital({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-4">
      <p className="text-xs text-slate-600">{label}</p>

      <div className="mt-2">
        <span className="text-xl font-bold">{value}</span>

        {unit && <span className="ml-1 text-xs text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}
