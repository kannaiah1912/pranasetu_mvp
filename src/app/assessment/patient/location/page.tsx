"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Navigation,
  Search,
} from "lucide-react";

import { getTranslations, type Language } from "../../../../translations";

export default function LocationPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [location, setLocation] = useState("");
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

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
      title: "Where are you?",
      subtitle:
        "Your location helps us understand which healthcare services may be nearby.",
      useLocation: "Use my current location",
      gettingLocation: "Getting your location...",
      locationFound: "Location found successfully.",
      locationError:
        "We couldn't access your location. You can enter it manually.",
      searchTitle: "Or enter your location",
      placeholder: "Village, town, city or district",
      continue: "Continue",
      back: "Back",
      optional: "You can skip this for now.",
    },

    hi: {
      title: "आप कहाँ हैं?",
      subtitle:
        "आपका स्थान हमें यह समझने में मदद करता है कि आपके पास कौन सी स्वास्थ्य सेवाएँ उपलब्ध हैं।",
      useLocation: "मेरी वर्तमान स्थिति का उपयोग करें",
      gettingLocation: "आपका स्थान प्राप्त किया जा रहा है...",
      locationFound: "स्थान सफलतापूर्वक मिल गया।",
      locationError:
        "हम आपके स्थान तक नहीं पहुँच सके। आप इसे स्वयं दर्ज कर सकते हैं।",
      searchTitle: "या अपना स्थान दर्ज करें",
      placeholder: "गाँव, शहर या जिला",
      continue: "आगे बढ़ें",
      back: "वापस",
      optional: "आप इसे अभी छोड़ सकते हैं।",
    },

    od: {
      title: "ଆପଣ କେଉଁଠାରେ ଅଛନ୍ତି?",
      subtitle:
        "ଆପଣଙ୍କ ସ୍ଥାନ ଆମକୁ ଆପଣଙ୍କ ନିକଟରେ କେଉଁ ସ୍ୱାସ୍ଥ୍ୟ ସେବା ଅଛି ତାହା ବୁଝିବାରେ ସାହାଯ୍ୟ କରେ।",
      useLocation: "ମୋର ବର୍ତ୍ତମାନ ସ୍ଥାନ ବ୍ୟବହାର କରନ୍ତୁ",
      gettingLocation: "ଆପଣଙ୍କ ସ୍ଥାନ ଖୋଜାଯାଉଛି...",
      locationFound: "ସ୍ଥାନ ସଫଳତାର ସହିତ ମିଳିଲା।",
      locationError:
        "ଆମେ ଆପଣଙ୍କ ସ୍ଥାନ ପାଇପାରିଲୁ ନାହିଁ। ଆପଣ ଏହାକୁ ନିଜେ ଲେଖିପାରିବେ।",
      searchTitle: "କିମ୍ବା ଆପଣଙ୍କ ସ୍ଥାନ ଲେଖନ୍ତୁ",
      placeholder: "ଗାଁ, ସହର କିମ୍ବା ଜିଲ୍ଲା",
      continue: "ଆଗକୁ ବଢ଼ନ୍ତୁ",
      back: "ପଛକୁ",
      optional: "ଆପଣ ଏହାକୁ ବର୍ତ୍ତମାନ ଛାଡ଼ିପାରିବେ।",
    },

    te: {
      title: "మీరు ఎక్కడ ఉన్నారు?",
      subtitle:
        "మీకు సమీపంలో ఉన్న ఆరోగ్య సేవలను అర్థం చేసుకోవడానికి మీ స్థానం మాకు సహాయపడుతుంది.",
      useLocation: "నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి",
      gettingLocation: "మీ స్థానాన్ని పొందుతోంది...",
      locationFound: "స్థానం విజయవంతంగా కనుగొనబడింది.",
      locationError:
        "మీ స్థానాన్ని యాక్సెస్ చేయలేకపోయాము. మీరు దాన్ని మాన్యువల్‌గా నమోదు చేయవచ్చు.",
      searchTitle: "లేదా మీ స్థానాన్ని నమోదు చేయండి",
      placeholder: "గ్రామం, పట్టణం, నగరం లేదా జిల్లా",
      continue: "కొనసాగించండి",
      back: "వెనుకకు",
      optional: "మీరు దీన్ని ప్రస్తుతానికి దాటవేయవచ్చు.",
    },

    bn: {
      title: "আপনি কোথায় আছেন?",
      subtitle:
        "আপনার কাছাকাছি কোন স্বাস্থ্যসেবা রয়েছে তা বুঝতে আপনার অবস্থান আমাদের সাহায্য করে।",
      useLocation: "আমার বর্তমান অবস্থান ব্যবহার করুন",
      gettingLocation: "আপনার অবস্থান খোঁজা হচ্ছে...",
      locationFound: "অবস্থান সফলভাবে পাওয়া গেছে।",
      locationError:
        "আমরা আপনার অবস্থান অ্যাক্সেস করতে পারিনি। আপনি এটি নিজে লিখতে পারেন।",
      searchTitle: "অথবা আপনার অবস্থান লিখুন",
      placeholder: "গ্রাম, শহর বা জেলা",
      continue: "এগিয়ে যান",
      back: "পেছনে",
      optional: "আপনি এটি আপাতত এড়িয়ে যেতে পারেন।",
    },

    ta: {
      title: "நீங்கள் எங்கே இருக்கிறீர்கள்?",
      subtitle:
        "உங்களுக்கு அருகில் உள்ள சுகாதார சேவைகளைப் புரிந்துகொள்ள உங்கள் இருப்பிடம் எங்களுக்கு உதவும்.",
      useLocation: "எனது தற்போதைய இருப்பிடத்தைப் பயன்படுத்தவும்",
      gettingLocation: "உங்கள் இருப்பிடம் பெறப்படுகிறது...",
      locationFound: "இருப்பிடம் வெற்றிகரமாக கண்டறியப்பட்டது.",
      locationError:
        "உங்கள் இருப்பிடத்தை அணுக முடியவில்லை. அதை கைமுறையாக உள்ளிடலாம்.",
      searchTitle: "அல்லது உங்கள் இருப்பிடத்தை உள்ளிடவும்",
      placeholder: "கிராமம், நகரம் அல்லது மாவட்டம்",
      continue: "தொடரவும்",
      back: "பின்னால்",
      optional: "இதை இப்போது தவிர்க்கலாம்.",
    },
  };

  const currentText = text[language];

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage(currentText.locationError);
      return;
    }

    setIsGettingLocation(true);
    setLocationMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        const coordinates = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

        setLocation(coordinates);
        setLocationMessage(currentText.locationFound);
        setIsGettingLocation(false);
      },
      () => {
        setLocationMessage(currentText.locationError);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  }

  function continueToSymptoms() {
    sessionStorage.setItem("pranaSetuPatientLocation", location.trim());

    window.location.href = "/assessment/patient/symptoms";
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() =>
              (window.location.href = "/assessment/patient/gender")
            }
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
          <span className="text-emerald-400">04</span>
          <span>05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-4/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* Main */}
      <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-6 py-12">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <MapPin size={30} />
          </div>

          <p className="text-sm font-medium text-emerald-400">
            {t.assessment.patient}
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            {currentText.title}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-slate-600 dark:text-slate-400">
            {currentText.subtitle}
          </p>
        </div>

        {/* GPS */}
        <div className="mx-auto mt-10 w-full max-w-md">
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={isGettingLocation}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-5 font-semibold text-emerald-300 transition hover:bg-emerald-500/15 disabled:cursor-wait disabled:opacity-60"
          >
            <Navigation size={22} />

            {isGettingLocation
              ? currentText.gettingLocation
              : currentText.useLocation}
          </button>

          {locationMessage && (
            <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-400">
              {locationMessage}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="mx-auto mt-8 flex w-full max-w-md items-center gap-4">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs uppercase tracking-wider text-slate-600">
            OR
          </span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Manual location */}
        <div className="mx-auto mt-8 w-full max-w-md">
          <div className="mb-3 flex items-center gap-2">
            <Search size={17} className="text-slate-500" />

            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {currentText.searchTitle}
            </label>
          </div>

          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setLocationMessage("");
            }}
            placeholder={currentText.placeholder}
            className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-5 py-4 outline-none transition placeholder:text-slate-600 focus:border-emerald-400"
          />

          <p className="mt-3 text-xs text-slate-600">{currentText.optional}</p>
        </div>

        {/* Continue */}
        <div className="mx-auto mt-8 w-full max-w-md">
          <button
            type="button"
            onClick={continueToSymptoms}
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
