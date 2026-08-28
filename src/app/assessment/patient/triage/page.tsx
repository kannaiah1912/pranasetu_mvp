"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import { getTranslations, type Language } from "../../../../translations";

type TriageLevel = "low" | "moderate" | "high" | "emergency";

export default function TriagePage() {
  const [language, setLanguage] = useState<Language>("en");
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [triageLevel, setTriageLevel] = useState<TriageLevel>("moderate");

  const [analysisText, setAnalysisText] = useState("");

  useEffect(() => {
    const savedLanguage = sessionStorage.getItem(
      "pranaSetuLanguage",
    ) as Language | null;

    if (savedLanguage) {
      setLanguage(savedLanguage);
    }

    /*
     * This is currently a DEMO triage engine.
     *
     * Later we will replace this with the real backend/AI
     * assessment after connecting MongoDB and the AI service.
     */
    const timer = setTimeout(() => {
      setIsAnalyzing(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const t = getTranslations(language);

  const text = {
    en: {
      title: "Initial health assessment",
      subtitle: "Prana-setu is reviewing the information you provided.",
      analyzing: "Analyzing your information...",
      completed: "Initial assessment complete",
      level: "Priority level",
      low: "Low priority",
      moderate: "Needs attention",
      high: "High priority",
      emergency: "Emergency",
      lowDescription:
        "Your current information does not indicate an immediate concern. Continue monitoring your symptoms.",
      moderateDescription:
        "Your symptoms may need medical attention. We recommend speaking with a healthcare professional.",
      highDescription: "Your symptoms may require prompt medical evaluation.",
      emergencyDescription:
        "Your information may indicate a medical emergency. Seek emergency medical care immediately.",
      reviewed: "Information reviewed",
      recommendation: "Initial recommendation",
      continue: "View assessment report",
      back: "Back",
      disclaimer:
        "This is an initial screening and is not a medical diagnosis.",
    },

    hi: {
      title: "प्रारंभिक स्वास्थ्य मूल्यांकन",
      subtitle: "Prana-setu आपके द्वारा दी गई जानकारी की समीक्षा कर रहा है।",
      analyzing: "आपकी जानकारी का विश्लेषण किया जा रहा है...",
      completed: "प्रारंभिक मूल्यांकन पूरा हुआ",
      level: "प्राथमिकता स्तर",
      low: "कम प्राथमिकता",
      moderate: "ध्यान देने की आवश्यकता",
      high: "उच्च प्राथमिकता",
      emergency: "आपातकाल",
      lowDescription:
        "आपकी वर्तमान जानकारी से तत्काल चिंता का संकेत नहीं मिलता। अपने लक्षणों पर नज़र रखें।",
      moderateDescription:
        "आपके लक्षणों पर चिकित्सकीय ध्यान देने की आवश्यकता हो सकती है। स्वास्थ्यकर्मी से बात करने की सलाह दी जाती है।",
      highDescription:
        "आपके लक्षणों के लिए जल्द चिकित्सकीय जांच की आवश्यकता हो सकती है।",
      emergencyDescription:
        "आपकी जानकारी किसी चिकित्सकीय आपातकाल का संकेत दे सकती है। तुरंत आपातकालीन चिकित्सा सहायता लें।",
      reviewed: "जानकारी की समीक्षा की गई",
      recommendation: "प्रारंभिक सलाह",
      continue: "मूल्यांकन रिपोर्ट देखें",
      back: "वापस",
      disclaimer: "यह प्रारंभिक स्क्रीनिंग है और चिकित्सकीय निदान नहीं है।",
    },

    od: {
      title: "ପ୍ରାରମ୍ଭିକ ସ୍ୱାସ୍ଥ୍ୟ ମୂଲ୍ୟାଙ୍କନ",
      subtitle: "Prana-setu ଆପଣ ଦେଇଥିବା ସୂଚନାର ସମୀକ୍ଷା କରୁଛି।",
      analyzing: "ଆପଣଙ୍କ ସୂଚନା ବିଶ୍ଳେଷଣ କରାଯାଉଛି...",
      completed: "ପ୍ରାରମ୍ଭିକ ମୂଲ୍ୟାଙ୍କନ ସମ୍ପୂର୍ଣ୍ଣ",
      level: "ପ୍ରାଥମିକତା ସ୍ତର",
      low: "କମ୍ ପ୍ରାଥମିକତା",
      moderate: "ଧ୍ୟାନ ଆବଶ୍ୟକ",
      high: "ଉଚ୍ଚ ପ୍ରାଥମିକତା",
      emergency: "ଜରୁରୀକାଳୀନ",
      lowDescription:
        "ଆପଣଙ୍କ ବର୍ତ୍ତମାନ ସୂଚନାରୁ ତୁରନ୍ତ ଚିନ୍ତାର ସଙ୍କେତ ମିଳୁନାହିଁ। ଆପଣଙ୍କ ଲକ୍ଷଣ ଉପରେ ନଜର ରଖନ୍ତୁ।",
      moderateDescription:
        "ଆପଣଙ୍କ ଲକ୍ଷଣ ପାଇଁ ଚିକିତ୍ସା ଧ୍ୟାନ ଆବଶ୍ୟକ ହୋଇପାରେ। ଜଣେ ସ୍ୱାସ୍ଥ୍ୟକର୍ମୀଙ୍କ ସହ କଥା ହୁଅନ୍ତୁ।",
      highDescription: "ଆପଣଙ୍କ ଲକ୍ଷଣ ପାଇଁ ଶୀଘ୍ର ଚିକିତ୍ସା ଯାଞ୍ଚ ଆବଶ୍ୟକ ହୋଇପାରେ।",
      emergencyDescription:
        "ଆପଣଙ୍କ ସୂଚନା ଏକ ଚିକିତ୍ସା ଜରୁରୀକାଳୀନ ସ୍ଥିତିର ସଙ୍କେତ ଦେଇପାରେ। ତୁରନ୍ତ ଜରୁରୀକାଳୀନ ଚିକିତ୍ସା ନିଅନ୍ତୁ।",
      reviewed: "ସୂଚନା ସମୀକ୍ଷା କରାଗଲା",
      recommendation: "ପ୍ରାରମ୍ଭିକ ପରାମର୍ଶ",
      continue: "ମୂଲ୍ୟାଙ୍କନ ରିପୋର୍ଟ ଦେଖନ୍ତୁ",
      back: "ପଛକୁ",
      disclaimer: "ଏହା ଏକ ପ୍ରାରମ୍ଭିକ ସ୍କ୍ରିନିଂ ଏବଂ ଡାକ୍ତରୀ ନିରାକରଣ ନୁହେଁ।",
    },

    te: {
      title: "ప్రాథమిక ఆరోగ్య అంచనా",
      subtitle: "Prana-setu మీరు అందించిన సమాచారాన్ని సమీక్షిస్తోంది.",
      analyzing: "మీ సమాచారాన్ని విశ్లేషిస్తోంది...",
      completed: "ప్రాథమిక అంచనా పూర్తయింది",
      level: "ప్రాధాన్యత స్థాయి",
      low: "తక్కువ ప్రాధాన్యత",
      moderate: "శ్రద్ధ అవసరం",
      high: "అధిక ప్రాధాన్యత",
      emergency: "అత్యవసర పరిస్థితి",
      lowDescription:
        "మీ ప్రస్తుత సమాచారం తక్షణ ఆందోళనను సూచించడం లేదు. మీ లక్షణాలను గమనిస్తూ ఉండండి.",
      moderateDescription:
        "మీ లక్షణాలకు వైద్య శ్రద్ధ అవసరం కావచ్చు. ఆరోగ్య నిపుణుడితో మాట్లాడాలని సూచిస్తున్నాము.",
      highDescription: "మీ లక్షణాలకు త్వరగా వైద్య పరీక్ష అవసరం కావచ్చు.",
      emergencyDescription:
        "మీ సమాచారం వైద్య అత్యవసర పరిస్థితిని సూచించవచ్చు. వెంటనే అత్యవసర వైద్య సహాయం పొందండి.",
      reviewed: "సమాచారం సమీక్షించబడింది",
      recommendation: "ప్రాథమిక సిఫార్సు",
      continue: "అంచనా నివేదికను చూడండి",
      back: "వెనుకకు",
      disclaimer: "ఇది ప్రాథమిక స్క్రీనింగ్ మాత్రమే, వైద్య నిర్ధారణ కాదు.",
    },

    bn: {
      title: "প্রাথমিক স্বাস্থ্য মূল্যায়ন",
      subtitle: "Prana-setu আপনার দেওয়া তথ্য পর্যালোচনা করছে।",
      analyzing: "আপনার তথ্য বিশ্লেষণ করা হচ্ছে...",
      completed: "প্রাথমিক মূল্যায়ন সম্পন্ন",
      level: "অগ্রাধিকার স্তর",
      low: "কম অগ্রাধিকার",
      moderate: "মনোযোগ প্রয়োজন",
      high: "উচ্চ অগ্রাধিকার",
      emergency: "জরুরি অবস্থা",
      lowDescription:
        "আপনার বর্তমান তথ্য তাৎক্ষণিক উদ্বেগের ইঙ্গিত দেয় না। আপনার উপসর্গগুলি পর্যবেক্ষণ করুন।",
      moderateDescription:
        "আপনার উপসর্গগুলির জন্য চিকিৎসা সংক্রান্ত মনোযোগ প্রয়োজন হতে পারে। একজন স্বাস্থ্যকর্মীর সঙ্গে কথা বলার পরামর্শ দেওয়া হচ্ছে।",
      highDescription:
        "আপনার উপসর্গগুলির জন্য দ্রুত চিকিৎসা মূল্যায়নের প্রয়োজন হতে পারে।",
      emergencyDescription:
        "আপনার তথ্য একটি চিকিৎসা জরুরি অবস্থার ইঙ্গিত দিতে পারে। অবিলম্বে জরুরি চিকিৎসা সহায়তা নিন।",
      reviewed: "তথ্য পর্যালোচনা করা হয়েছে",
      recommendation: "প্রাথমিক সুপারিশ",
      continue: "মূল্যায়ন রিপোর্ট দেখুন",
      back: "পেছনে",
      disclaimer: "এটি একটি প্রাথমিক স্ক্রিনিং এবং চিকিৎসা নির্ণয় নয়।",
    },

    ta: {
      title: "ஆரம்ப சுகாதார மதிப்பீடு",
      subtitle: "Prana-setu நீங்கள் வழங்கிய தகவல்களை மதிப்பாய்வு செய்கிறது.",
      analyzing: "உங்கள் தகவல் பகுப்பாய்வு செய்யப்படுகிறது...",
      completed: "ஆரம்ப மதிப்பீடு முடிந்தது",
      level: "முன்னுரிமை நிலை",
      low: "குறைந்த முன்னுரிமை",
      moderate: "கவனம் தேவை",
      high: "அதிக முன்னுரிமை",
      emergency: "அவசரநிலை",
      lowDescription:
        "உங்கள் தற்போதைய தகவல் உடனடி கவலையைச் சுட்டிக்காட்டவில்லை. உங்கள் அறிகுறிகளைக் கண்காணிக்கவும்.",
      moderateDescription:
        "உங்கள் அறிகுறிகளுக்கு மருத்துவ கவனம் தேவைப்படலாம். சுகாதார நிபுணரிடம் பேச பரிந்துரைக்கிறோம்.",
      highDescription:
        "உங்கள் அறிகுறிகளுக்கு விரைவான மருத்துவ மதிப்பீடு தேவைப்படலாம்.",
      emergencyDescription:
        "உங்கள் தகவல் மருத்துவ அவசரநிலையைக் குறிக்கலாம். உடனடியாக அவசர மருத்துவ உதவியைப் பெறுங்கள்.",
      reviewed: "தகவல் மதிப்பாய்வு செய்யப்பட்டது",
      recommendation: "ஆரம்ப பரிந்துரை",
      continue: "மதிப்பீட்டு அறிக்கையைப் பார்க்கவும்",
      back: "பின்னால்",
      disclaimer: "இது ஆரம்ப ஸ்கிரீனிங் மட்டுமே, மருத்துவ நோயறிதல் அல்ல.",
    },
  };

  const currentText = text[language];

  const levelInfo = {
    low: {
      title: currentText.low,
      description: currentText.lowDescription,
      icon: ShieldCheck,
    },
    moderate: {
      title: currentText.moderate,
      description: currentText.moderateDescription,
      icon: AlertTriangle,
    },
    high: {
      title: currentText.high,
      description: currentText.highDescription,
      icon: AlertTriangle,
    },
    emergency: {
      title: currentText.emergency,
      description: currentText.emergencyDescription,
      icon: AlertTriangle,
    },
  };

  const currentLevel = levelInfo[triageLevel];
  const LevelIcon = currentLevel.icon;

  function continueToReport() {
    sessionStorage.setItem("pranaSetuTriageLevel", triageLevel);

    window.location.href = "/assessment/patient/report";
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() =>
              (window.location.href = "/assessment/patient/summary")
            }
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-white"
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
          <span className="text-emerald-400">05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full rounded-full bg-emerald-500" />
        </div>
      </div>

      <section className="mx-auto max-w-2xl px-6 py-16">
        {isAnalyzing ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <Loader2 size={38} className="animate-spin" />
            </div>

            <h1 className="mt-8 text-2xl font-bold sm:text-3xl">
              {currentText.analyzing}
            </h1>

            <p className="mt-3 max-w-md text-slate-500">
              {currentText.subtitle}
            </p>
          </div>
        ) : (
          <>
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <Brain size={30} />
              </div>

              <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
                {currentText.completed}
              </h1>
            </div>

            {/* Priority card */}
            <div className="mt-10 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
              <p className="text-sm text-slate-500">{currentText.level}</p>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400">
                  <LevelIcon size={28} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">{currentLevel.title}</h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {currentLevel.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Reviewed */}
            <div className="mt-5 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={21} className="text-emerald-400" />

                <span className="font-medium">{currentText.reviewed}</span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {currentText.recommendation}
              </p>
            </div>

            {/* Disclaimer */}
            <div className="mt-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 px-5 py-4 text-center text-xs leading-5 text-slate-600">
              {currentText.disclaimer}
            </div>

            {/* Continue */}
            <button
              type="button"
              onClick={continueToReport}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 hover:bg-emerald-400"
            >
              {currentText.continue}
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </section>
    </main>
  );
}
