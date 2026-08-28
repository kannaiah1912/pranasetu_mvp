"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Globe2,
  UserRound,
  HeartPulse,
} from "lucide-react";
import Link from "next/link";

import { getTranslations, type Language } from "../../translations";

const languages: {
  code: Language;
  name: string;
  native: string;
}[] = [
  {
    code: "en",
    name: "English",
    native: "English",
  },
  {
    code: "hi",
    name: "Hindi",
    native: "हिन्दी",
  },
  {
    code: "od",
    name: "Odia",
    native: "ଓଡ଼ିଆ",
  },
  {
    code: "te",
    name: "Telugu",
    native: "తెలుగు",
  },
  {
    code: "bn",
    name: "Bengali",
    native: "বাংলা",
  },
  {
    code: "ta",
    name: "Tamil",
    native: "தமிழ்",
  },
];

export default function AssessmentPage() {
  const [step, setStep] = useState<"language" | "role">("language");

  const [language, setLanguage] = useState<Language>("en");

  const [role, setRole] = useState<"patient" | "health-worker" | "">("");

  const t = getTranslations(language);

  function selectLanguage(selectedLanguage: Language) {
    setLanguage(selectedLanguage);

    sessionStorage.setItem("pranaSetuLanguage", selectedLanguage);

    setStep("role");
  }

  function selectRole(selectedRole: "patient" | "health-worker") {
    setRole(selectedRole);
  }

  function continueAssessment() {
    if (!role) return;

    if (role === "patient") {
      window.location.href = "/assessment/patient";
    } else {
      window.location.href = "/assessment/health-worker";
    }
  }

  return (
    <main className="min-h-screen bg-white text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to home
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
                P
              </div>

              <span className="font-semibold">Prana-setu</span>
            </div>

          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="mx-auto max-w-3xl px-6 pt-8">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-500">
          <span className="text-emerald-500 dark:text-emerald-400">
            01 Language
          </span>

          <span
            className={
              step === "role" ? "text-emerald-500 dark:text-emerald-400" : ""
            }
          >
            02 {t.assessment.patient}
          </span>

          <span>03 {t.assessment.symptoms}</span>

          <span>04 {t.assessment.triage}</span>

          <span>05 {t.assessment.report}</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className={`h-full rounded-full bg-emerald-500 transition-all duration-300 ${
              step === "language" ? "w-1/5" : "w-2/5"
            }`}
          />
        </div>
      </div>

      {/* Main Content */}
      <section className="mx-auto max-w-2xl px-6 py-12">
        {/* LANGUAGE SCREEN */}
        {step === "language" && (
          <>
            <div className="mb-8">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                <Globe2 size={27} />
              </div>

              <h1 className="text-3xl font-bold sm:text-4xl">
                Let&apos;s get started
              </h1>

              <p className="mt-3 text-slate-600 dark:text-slate-400">
                First, choose the language you&apos;d like to use.
              </p>
            </div>

            <div className="grid gap-3">
              {languages.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => selectLanguage(item.code)}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 text-left transition hover:border-emerald-400/40 hover:bg-emerald-50 active:scale-[0.99] dark:border-white/10 dark:bg-white/5 dark:hover:bg-emerald-500/5"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-500">
                      {item.native}
                    </p>
                  </div>

                  <ArrowRight
                    className="text-slate-600 dark:text-slate-400 dark:text-slate-500"
                    size={20}
                  />
                </button>
              ))}
            </div>
          </>
        )}

        {/* ROLE SCREEN */}
        {step === "role" && (
          <>
            <div className="mb-8">
              <button
                type="button"
                onClick={() => setStep("language")}
                className="mb-6 flex items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900 dark:text-slate-500 dark:hover:text-white"
              >
                <ArrowLeft size={16} />

                {t.roleSelection.changeLanguage}
              </button>

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                <UserRound size={27} />
              </div>

              <p className="mb-2 text-sm text-emerald-500 dark:text-emerald-400">
                {t.languageName}
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl">
                {t.roleSelection.title}
              </h1>

              <p className="mt-3 text-slate-600 dark:text-slate-400">
                {t.roleSelection.subtitle}
              </p>
            </div>

            <div className="space-y-4">
              {/* Patient */}
              <button
                type="button"
                onClick={() => selectRole("patient")}
                className={`w-full rounded-2xl border p-6 text-left transition ${
                  role === "patient"
                    ? "border-emerald-400 bg-emerald-500/10"
                    : "border-slate-200 bg-slate-50 hover:border-emerald-400/30 dark:border-white/10 dark:bg-white/5"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                    <UserRound size={24} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold">
                      {t.roleSelection.patient.title}
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-500">
                      {t.roleSelection.patient.description}
                    </p>
                  </div>
                </div>
              </button>

              {/* Health Worker */}
              <button
                type="button"
                onClick={() => selectRole("health-worker")}
                className={`w-full rounded-2xl border p-6 text-left transition ${
                  role === "health-worker"
                    ? "border-blue-400 bg-blue-500/10"
                    : "border-slate-200 bg-slate-50 hover:border-blue-400/30 dark:border-white/10 dark:bg-white/5"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
                    <HeartPulse size={24} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold">
                      {t.roleSelection.healthWorker.title}
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-500">
                      {t.roleSelection.healthWorker.description}
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Continue */}
            <button
              type="button"
              disabled={!role}
              onClick={continueAssessment}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.roleSelection.continue}

              <ArrowRight size={18} />
            </button>
          </>
        )}
      </section>
    </main>
  );
}
