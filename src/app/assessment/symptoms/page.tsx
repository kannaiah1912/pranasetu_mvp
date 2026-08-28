"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Mic, Square, Check } from "lucide-react";
import Link from "next/link";

const commonSymptoms = [
  "Chest pain",
  "Breathing difficulty",
  "Fever",
  "Cough",
  "Headache",
  "Dizziness",
  "Abdominal pain",
  "Vomiting",
  "Diarrhea",
  "Weakness",
  "Back pain",
  "Injury",
];

export default function SymptomsPage() {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState("");
  const [duration, setDuration] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("English");
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState("");

  function toggleSymptom(symptom: string) {
    setSelectedSymptoms((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom],
    );

    setError("");
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();

    if (selectedSymptoms.length === 0) {
      setError("Please select at least one symptom.");
      return;
    }

    if (!severity || !duration) {
      setError("Please provide the severity and duration.");
      return;
    }

    const symptomData = {
      selectedSymptoms,
      severity,
      duration,
      location,
      description,
      language,
    };

    console.log("Symptoms:", symptomData);

    alert("Symptoms recorded successfully!");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-4xl items-center px-6 py-5">
          <Link
            href="/assessment/vitals"
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Vitals
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <span className="font-semibold">Prana-setu</span>
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="mx-auto max-w-4xl px-6 pt-8">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="text-emerald-400">01 Patient</span>
          <span className="text-emerald-400">02 Vitals</span>
          <span className="text-emerald-400">03 Symptoms</span>
          <span>04 Triage</span>
          <span>05 Report</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-3/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* Main */}
      <section className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <Mic size={24} />
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Tell us what you're feeling
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Select your symptoms or describe them naturally using your voice.
          </p>
        </div>

        <form onSubmit={handleContinue} className="space-y-6">
          {/* Common symptoms */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
            <h2 className="text-lg font-semibold">
              What symptoms are you experiencing?
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select all that apply.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {commonSymptoms.map((symptom) => {
                const selected = selectedSymptoms.includes(symptom);

                return (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    className={`flex min-h-12 items-center justify-between rounded-xl border px-3 py-3 text-left text-sm transition ${
                      selected
                        ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                        : "border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-white/20"
                    }`}
                  >
                    <span>{symptom}</span>

                    {selected && <Check size={16} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice input */}
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Or describe your symptoms
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Speak naturally. You don't need medical terminology.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsRecording(!isRecording)}
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition ${
                  isRecording
                    ? "bg-red-500 text-white"
                    : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                }`}
              >
                {isRecording ? <Square size={20} /> : <Mic size={22} />}
              </button>
            </div>

            {isRecording && (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-400" />
                Recording... Tap the button to stop.
              </div>
            )}

            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium">Language</label>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-400"
              >
                <option>English</option>
                <option>Hindi</option>
                <option>Odia</option>
                <option>Telugu</option>
                <option>Bengali</option>
                <option>Tamil</option>
              </select>
            </div>
          </div>

          {/* Severity */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
            <h2 className="text-lg font-semibold">
              How severe are your symptoms?
            </h2>

            <div className="mt-5 grid grid-cols-3 gap-3">
              {["Mild", "Moderate", "Severe"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSeverity(item);
                    setError("");
                  }}
                  className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    severity === item
                      ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                      : "border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-white/20"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
            <label className="block text-lg font-semibold">
              How long have you had these symptoms?
            </label>

            <select
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                setError("");
              }}
              className="mt-5 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-400"
            >
              <option value="">Select duration</option>
              <option>Just started</option>
              <option>Less than 1 hour</option>
              <option>1–6 hours</option>
              <option>6–24 hours</option>
              <option>1–3 days</option>
              <option>More than 3 days</option>
            </select>
          </div>

          {/* Location */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
            <label className="block text-lg font-semibold">
              Where are you experiencing the symptoms?
            </label>

            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Example: Chest, stomach, head..."
              className="mt-5 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-sm outline-none placeholder:text-slate-600 focus:border-emerald-400"
            />
          </div>

          {/* Additional description */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
            <label className="block text-lg font-semibold">
              Anything else you'd like to tell us?
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="Describe anything else that may be important..."
              className="mt-5 w-full resize-none rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-sm outline-none placeholder:text-slate-600 focus:border-emerald-400"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Continue */}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Continue to Triage
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-slate-600">
          For this prototype, use demo information rather than real medical
          data.
        </p>
      </section>
    </main>
  );
}
