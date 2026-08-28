"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  Thermometer,
  Activity,
} from "lucide-react";
import Link from "next/link";

export default function VitalsPage() {
  const [vitals, setVitals] = useState({
    heartRate: "",
    spo2: "",
    temperature: "",
    systolicBP: "",
    diastolicBP: "",
    source: "manual",
  });

  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setVitals({
      ...vitals,
      [e.target.name]: e.target.value,
    });

    setError("");
  }

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();

    if (
      !vitals.heartRate ||
      !vitals.spo2 ||
      !vitals.temperature ||
      !vitals.systolicBP ||
      !vitals.diastolicBP
    ) {
      setError("Please enter all vital measurements.");
      return;
    }

    console.log("Vitals:", vitals);

    // Temporary until we connect the complete assessment flow.
    alert("Vitals recorded successfully!");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-4xl items-center px-6 py-5">
          <Link
            href="/assessment"
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Patient Information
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
          <span>03 Symptoms</span>
          <span>04 Triage</span>
          <span>05 Report</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* Main */}
      <section className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
            <HeartPulse size={25} />
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Let's check the vitals
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Enter the patient's latest measurements. Camera-based measurement
            will be added later.
          </p>
        </div>

        <form
          onSubmit={handleContinue}
          className="space-y-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8"
        >
          {/* Heart Rate */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950/60 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
                <HeartPulse size={20} />
              </div>

              <div>
                <h2 className="font-semibold">Heart Rate</h2>
                <p className="text-xs text-slate-500">Beats per minute</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                name="heartRate"
                value={vitals.heartRate}
                onChange={handleChange}
                placeholder="78"
                min="20"
                max="250"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
              />

              <span className="text-sm text-slate-500">BPM</span>
            </div>
          </div>

          {/* SpO2 */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950/60 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                <Activity size={20} />
              </div>

              <div>
                <h2 className="font-semibold">Blood Oxygen</h2>
                <p className="text-xs text-slate-500">
                  Oxygen saturation level
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                name="spo2"
                value={vitals.spo2}
                onChange={handleChange}
                placeholder="98"
                min="50"
                max="100"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
              />

              <span className="text-sm text-slate-500">%</span>
            </div>
          </div>

          {/* Temperature */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950/60 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-400">
                <Thermometer size={20} />
              </div>

              <div>
                <h2 className="font-semibold">Temperature</h2>
                <p className="text-xs text-slate-500">Body temperature</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                name="temperature"
                value={vitals.temperature}
                onChange={handleChange}
                placeholder="98.6"
                step="0.1"
                min="85"
                max="115"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
              />

              <span className="text-sm text-slate-500">°F</span>
            </div>
          </div>

          {/* Blood Pressure */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950/60 p-5">
            <div className="mb-4">
              <h2 className="font-semibold">Blood Pressure</h2>
              <p className="text-xs text-slate-500">
                Enter systolic and diastolic pressure
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-xs text-slate-500">
                  Systolic
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    name="systolicBP"
                    value={vitals.systolicBP}
                    onChange={handleChange}
                    placeholder="120"
                    min="50"
                    max="250"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
                  />

                  <span className="text-xs text-slate-500">mmHg</span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs text-slate-500">
                  Diastolic
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    name="diastolicBP"
                    value={vitals.diastolicBP}
                    onChange={handleChange}
                    placeholder="80"
                    min="30"
                    max="150"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
                  />

                  <span className="text-xs text-slate-500">mmHg</span>
                </div>
              </div>
            </div>
          </div>

          {/* Source */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              How were these measurements obtained?
            </label>

            <select
              name="source"
              value={vitals.source}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-400"
            >
              <option value="manual">Manual entry</option>
              <option value="medical-device">Medical device</option>
              <option value="camera">Smartphone camera (coming soon)</option>
            </select>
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
            Continue to Symptoms
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-slate-600">
          For this prototype, use demo measurements rather than real medical
          data.
        </p>
      </section>
    </main>
  );
}
