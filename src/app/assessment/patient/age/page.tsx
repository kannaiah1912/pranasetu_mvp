"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, CalendarDays } from "lucide-react";

import { getTranslations, type Language } from "../../../../translations";

export default function AgePage() {
  const [language, setLanguage] = useState<Language>("en");
  const [age, setAge] = useState(18);

  useEffect(() => {
    const savedLanguage = sessionStorage.getItem(
      "pranaSetuLanguage",
    ) as Language | null;

    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  const t = getTranslations(language);

  function decreaseAge() {
    setAge((current) => Math.max(0, current - 1));
  }

  function increaseAge() {
    setAge((current) => Math.min(120, current + 1));
  }

  function continueToNext() {
    sessionStorage.setItem("pranaSetuPatientAge", age.toString());

    window.location.href = "/assessment/patient/gender";
  }

  const text = {
    en: {
      title: "How old are you?",
      subtitle: "Use the buttons to select your age.",
      continue: "Continue",
      years: "years old",
    },
    hi: {
      title: "आपकी उम्र कितनी है?",
      subtitle: "अपनी उम्र चुनने के लिए बटन दबाएं।",
      continue: "आगे बढ़ें",
      years: "वर्ष",
    },
    od: {
      title: "ଆପଣଙ୍କ ବୟସ କେତେ?",
      subtitle: "ଆପଣଙ୍କ ବୟସ ବାଛିବା ପାଇଁ ବଟନ୍ ଦବାନ୍ତୁ।",
      continue: "ଆଗକୁ ବଢ଼ନ୍ତୁ",
      years: "ବର୍ଷ",
    },
    te: {
      title: "మీ వయస్సు ఎంత?",
      subtitle: "మీ వయస్సును ఎంచుకోవడానికి బటన్లను ఉపయోగించండి.",
      continue: "కొనసాగించండి",
      years: "సంవత్సరాలు",
    },
    bn: {
      title: "আপনার বয়স কত?",
      subtitle: "আপনার বয়স নির্বাচন করতে বোতাম ব্যবহার করুন।",
      continue: "এগিয়ে যান",
      years: "বছর",
    },
    ta: {
      title: "உங்கள் வயது என்ன?",
      subtitle: "உங்கள் வயதைத் தேர்ந்தெடுக்க பொத்தான்களைப் பயன்படுத்தவும்.",
      continue: "தொடரவும்",
      years: "வயது",
    },
  };

  const currentText = text[language];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() => (window.location.href = "/assessment/patient")}
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            {t.roleSelection.changeLanguage}
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <span className="font-semibold">Prana-setu</span>
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="mx-auto max-w-2xl px-6 pt-8">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="text-emerald-400">01</span>
          <span className="text-emerald-400">02</span>
          <span>03</span>
          <span>04</span>
          <span>05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* Main */}
      <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-6 py-12">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <CalendarDays size={30} />
          </div>

          <p className="text-sm font-medium text-emerald-400">
            {t.assessment.patient}
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            {currentText.title}
          </h1>

          <p className="mx-auto mt-4 max-w-md text-slate-600 dark:text-slate-400">
            {currentText.subtitle}
          </p>
        </div>

        {/* Age selector */}
        <div className="mx-auto mt-12 flex items-center gap-5 sm:gap-8">
          <button
            type="button"
            onClick={decreaseAge}
            disabled={age <= 0}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 transition hover:border-emerald-400 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Minus size={24} />
          </button>

          <div className="flex min-w-[150px] flex-col items-center">
            <span className="text-7xl font-bold tracking-tight text-white">
              {age}
            </span>

            <span className="mt-2 text-sm text-slate-500">
              {currentText.years}
            </span>
          </div>

          <button
            type="button"
            onClick={increaseAge}
            disabled={age >= 120}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 transition hover:border-emerald-400 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus size={24} />
          </button>
        </div>

        {/* Continue */}
        <div className="mx-auto mt-12 w-full max-w-md">
          <button
            type="button"
            onClick={continueToNext}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            {currentText.continue}
            <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </main>
  );
}
