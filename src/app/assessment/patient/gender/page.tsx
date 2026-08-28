"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, UserRound } from "lucide-react";

import { getTranslations, type Language } from "../../../../translations";

type Gender = "male" | "female" | "other" | "prefer-not-to-say" | "";

export default function GenderPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [gender, setGender] = useState<Gender>("");

  useEffect(() => {
    const savedLanguage = sessionStorage.getItem(
      "pranaSetuLanguage",
    ) as Language | null;

    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  const t = getTranslations(language);

  const text = {
    en: {
      title: "Which option describes you?",
      subtitle: "Choose the option that feels right for you.",
      male: "Male",
      female: "Female",
      other: "Other",
      preferNot: "Prefer not to say",
      continue: "Continue",
      back: "Back",
    },
    hi: {
      title: "आपके लिए कौन सा विकल्प सही है?",
      subtitle: "अपने लिए सही विकल्प चुनें।",
      male: "पुरुष",
      female: "महिला",
      other: "अन्य",
      preferNot: "बताना पसंद नहीं",
      continue: "आगे बढ़ें",
      back: "वापस",
    },
    od: {
      title: "ଆପଣଙ୍କ ପାଇଁ କେଉଁ ବିକଳ୍ପ ଠିକ୍?",
      subtitle: "ଆପଣଙ୍କ ପାଇଁ ଠିକ୍ ବିକଳ୍ପ ବାଛନ୍ତୁ।",
      male: "ପୁରୁଷ",
      female: "ମହିଳା",
      other: "ଅନ୍ୟ",
      preferNot: "କହିବାକୁ ଚାହୁଁନାହିଁ",
      continue: "ଆଗକୁ ବଢ଼ନ୍ତୁ",
      back: "ପଛକୁ",
    },
    te: {
      title: "మిమ్మల్ని ఏ ఎంపిక వివరిస్తుంది?",
      subtitle: "మీకు సరైన ఎంపికను ఎంచుకోండి.",
      male: "పురుషుడు",
      female: "స్త్రీ",
      other: "ఇతర",
      preferNot: "చెప్పడానికి ఇష్టపడను",
      continue: "కొనసాగించండి",
      back: "వెనుకకు",
    },
    bn: {
      title: "কোন বিকল্পটি আপনার জন্য প্রযোজ্য?",
      subtitle: "আপনার জন্য সঠিক বিকল্পটি বেছে নিন।",
      male: "পুরুষ",
      female: "মহিলা",
      other: "অন্যান্য",
      preferNot: "বলতে চাই না",
      continue: "এগিয়ে যান",
      back: "পেছনে",
    },
    ta: {
      title: "எந்த விருப்பம் உங்களைப் பொருத்தமாகக் குறிப்பிடுகிறது?",
      subtitle: "உங்களுக்கு சரியான விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
      male: "ஆண்",
      female: "பெண்",
      other: "மற்றவை",
      preferNot: "சொல்ல விரும்பவில்லை",
      continue: "தொடரவும்",
      back: "பின்னால்",
    },
  };

  const currentText = text[language];

  function continueToLocation() {
    if (!gender) return;

    sessionStorage.setItem("pranaSetuPatientGender", gender);

    window.location.href = "/assessment/patient/location";
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() => (window.location.href = "/assessment/patient/age")}
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            {currentText.back}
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
          <span className="text-emerald-400">03</span>
          <span>04</span>
          <span>05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-3/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* Main */}
      <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-6 py-12">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <UserRound size={30} />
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

        {/* Options */}
        <div className="mx-auto mt-10 grid w-full max-w-md gap-3">
          <GenderOption
            label={currentText.male}
            selected={gender === "male"}
            onClick={() => setGender("male")}
          />

          <GenderOption
            label={currentText.female}
            selected={gender === "female"}
            onClick={() => setGender("female")}
          />

          <GenderOption
            label={currentText.other}
            selected={gender === "other"}
            onClick={() => setGender("other")}
          />

          <GenderOption
            label={currentText.preferNot}
            selected={gender === "prefer-not-to-say"}
            onClick={() => setGender("prefer-not-to-say")}
          />
        </div>

        {/* Continue */}
        <div className="mx-auto mt-8 w-full max-w-md">
          <button
            type="button"
            disabled={!gender}
            onClick={continueToLocation}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {currentText.continue}
            <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </main>
  );
}

function GenderOption({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-16 items-center justify-between rounded-2xl border px-5 py-4 text-left transition ${
        selected
          ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
          : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:border-emerald-400/30"
      }`}
    >
      <span className="font-medium">{label}</span>

      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
          selected ? "border-emerald-400" : "border-white/20"
        }`}
      >
        {selected && (
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        )}
      </span>
    </button>
  );
}
