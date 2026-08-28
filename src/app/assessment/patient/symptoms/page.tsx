"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Mic,
  Square,
  Check,
  MessageCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { getTranslations, type Language } from "../../../../translations";

// ======================================================
// COMMON SYMPTOMS
// ======================================================

const commonSymptoms = [
  {
    key: "fever",
    en: "Fever",
    hi: "बुखार",
    od: "ଜ୍ୱର",
    te: "జ్వరం",
    bn: "জ্বর",
    ta: "காய்ச்சல்",
  },
  {
    key: "cough",
    en: "Cough",
    hi: "खांसी",
    od: "କାଶ",
    te: "దగ్గు",
    bn: "কাশি",
    ta: "இருமல்",
  },
  {
    key: "chest-pain",
    en: "Chest pain",
    hi: "सीने में दर्द",
    od: "ଛାତି ଯନ୍ତ୍ରଣା",
    te: "ఛాతీ నొప్పి",
    bn: "বুকে ব্যথা",
    ta: "மார்பு வலி",
  },
  {
    key: "breathing",
    en: "Breathing difficulty",
    hi: "सांस लेने में कठिनाई",
    od: "ଶ୍ୱାସ ନେବାରେ କଷ୍ଟ",
    te: "శ్వాస తీసుకోవడంలో ఇబ్బంది",
    bn: "শ্বাস নিতে অসুবিধা",
    ta: "சுவாசிப்பதில் சிரমা",
  },
  {
    key: "headache",
    en: "Headache",
    hi: "सिरदर्द",
    od: "ମୁଣ୍ଡବିନ୍ଧା",
    te: "తలనొప్పి",
    bn: "মাথাব্যথা",
    ta: "தலைவலி",
  },
  {
    key: "dizziness",
    en: "Dizziness",
    hi: "चक्कर",
    od: "ମୁଣ୍ଡ ବୁଲାଇବା",
    te: "తల తిరగడం",
    bn: "মাথা ঘোরা",
    ta: "தலைச்சுற்றல்",
  },
  {
    key: "stomach-pain",
    en: "Stomach pain",
    hi: "पेट में दर्द",
    od: "ପେଟ ଯନ୍ତ୍ରଣା",
    te: "కడుపు నొప్పి",
    bn: "পেটে ব্যথা",
    ta: "வயிற்று வலி",
  },
  {
    key: "vomiting",
    en: "Vomiting",
    hi: "उल्टी",
    od: "ବାନ୍ତି",
    te: "వాంతులు",
    bn: "বমি",
    ta: "வாந்தி",
  },
];

type SupportedLanguage = "en" | "hi" | "od" | "te" | "bn" | "ta";

// ======================================================
// WHISPER
// ======================================================

// Keep Whisper loaded while this page is open.
let whisperPipeline: any = null;

const whisperLanguages: Record<Language, string> = {
  en: "english",
  hi: "hindi",
  od: "odia",
  te: "telugu",
  bn: "bengali",
  ta: "tamil",
};

// ======================================================
// COMPONENT
// ======================================================

export default function SymptomsPage() {
  const [language, setLanguage] = useState<Language>("en");

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const [description, setDescription] = useState("");

  const [isRecording, setIsRecording] = useState(false);

  const [isTranscribing, setIsTranscribing] = useState(false);

  const [isLoadingModel, setIsLoadingModel] = useState(false);

  const [modelProgress, setModelProgress] = useState(0);

  const [error, setError] = useState("");

  const [supported, setSupported] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const mediaStreamRef = useRef<MediaStream | null>(null);

  const audioChunksRef = useRef<Blob[]>([]);

  // ======================================================
  // LOAD LANGUAGE
  // ======================================================

  useEffect(() => {
    const savedLanguage = sessionStorage.getItem(
      "pranaSetuLanguage",
    ) as Language | null;

    if (savedLanguage) {
      setLanguage(savedLanguage);
    }

    if (
      typeof window !== "undefined" &&
      !navigator.mediaDevices?.getUserMedia
    ) {
      setSupported(false);
    }

    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const t = getTranslations(language);

  // ======================================================
  // TRANSLATIONS
  // ======================================================

  const text = {
    en: {
      title: "What are you feeling?",
      subtitle:
        "You can tell us in your own words. You don't need medical terms.",
      speak: "Tap the microphone and tell us",
      listening: "Listening...",
      processing: "Converting speech to text...",
      loading: "Loading speech model...",
      selected: "Common symptoms",
      selectAll: "Select anything you're experiencing.",
      description: "Anything else?",
      placeholder: "Tell us anything else you think is important...",
      continue: "Continue",
      back: "Back",
      required: "Please tell us at least one symptom.",
      voiceNote:
        "You can speak naturally and PranaSetu will convert your voice to text.",
    },

    hi: {
      title: "आप क्या महसूस कर रहे हैं?",
      subtitle:
        "आप अपने शब्दों में बता सकते हैं। मेडिकल शब्दों की जरूरत नहीं है।",
      speak: "माइक्रोफोन दबाकर बताएं",
      listening: "सुना जा रहा है...",
      processing: "आवाज़ को टेक्स्ट में बदला जा रहा है...",
      loading: "स्पीच मॉडल लोड हो रहा है...",
      selected: "आम लक्षण",
      selectAll: "जो भी लक्षण हो रहे हैं उन्हें चुनें।",
      description: "कुछ और बताना चाहते हैं?",
      placeholder: "ऐसी कोई और बात बताएं जो महत्वपूर्ण हो...",
      continue: "आगे बढ़ें",
      back: "वापस",
      required: "कृपया कम से कम एक लक्षण बताएं।",
      voiceNote:
        "आप सामान्य रूप से बोल सकते हैं और PranaSetu आपकी आवाज़ को टेक्स्ट में बदल देगा।",
    },

    od: {
      title: "ଆପଣ କଣ ଅନୁଭବ କରୁଛନ୍ତି?",
      subtitle: "ଆପଣ ନିଜ ଭାଷାରେ କହିପାରିବେ। ଡାକ୍ତରୀ ଶବ୍ଦର ଆବଶ୍ୟକତା ନାହିଁ।",
      speak: "ମାଇକ୍ରୋଫୋନ୍ ଦବାଇ କୁହନ୍ତୁ",
      listening: "ଶୁଣାଯାଉଛି...",
      processing: "ସ୍ୱରକୁ ଟେକ୍ସଟ୍‌ରେ ପରିବର୍ତ୍ତନ କରାଯାଉଛି...",
      loading: "ସ୍ପିଚ୍ ମଡେଲ୍ ଲୋଡ୍ ହେଉଛି...",
      selected: "ସାଧାରଣ ଲକ୍ଷଣ",
      selectAll: "ଆପଣଙ୍କର ଥିବା ଲକ୍ଷଣଗୁଡ଼ିକ ବାଛନ୍ତୁ।",
      description: "ଆଉ କିଛି କହିବାକୁ ଚାହୁଁଛନ୍ତି?",
      placeholder: "ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଲାଗୁଥିବା ଅନ୍ୟ କିଛି କୁହନ୍ତୁ...",
      continue: "ଆଗକୁ ବଢ଼ନ୍ତୁ",
      back: "ପଛକୁ",
      required: "ଦୟାକରି ଅତି କମରେ ଗୋଟିଏ ଲକ୍ଷଣ ବାଛନ୍ତୁ।",
      voiceNote:
        "ଆପଣ ସ୍ୱାଭାବିକ ଭାବରେ କହିପାରିବେ ଏବଂ PranaSetu ଆପଣଙ୍କ ସ୍ୱରକୁ ଟେକ୍ସଟ୍‌ରେ ପରିବର୍ତ୍ତନ କରିବ।",
    },

    te: {
      title: "మీకు ఏమి అనిపిస్తోంది?",
      subtitle: "మీ మాటల్లో చెప్పవచ్చు. వైద్య పదాలు అవసరం లేదు.",
      speak: "మైక్రోఫోన్ నొక్కి చెప్పండి",
      listening: "వింటోంది...",
      processing: "వాయిస్‌ను టెక్స్ట్‌గా మారుస్తోంది...",
      loading: "స్పీచ్ మోడల్ లోడ్ అవుతోంది...",
      selected: "సాధారణ లక్షణాలు",
      selectAll: "మీకు ఉన్న లక్షణాలను ఎంచుకోండి.",
      description: "ఇంకేమైనా చెప్పాలనుకుంటున్నారా?",
      placeholder: "ముఖ్యమైనదిగా అనిపించే మరేదైనా చెప్పండి...",
      continue: "కొనసాగించండి",
      back: "వెనుకకు",
      required: "దయచేసి కనీసం ఒక లక్షణాన్ని ఎంచుకోండి.",
      voiceNote:
        "మీరు సహజంగా మాట్లాడవచ్చు మరియు PranaSetu మీ వాయిస్‌ను టెక్స్ట్‌గా మారుస్తుంది.",
    },

    bn: {
      title: "আপনি কী অনুভব করছেন?",
      subtitle:
        "আপনি নিজের ভাষায় বলতে পারেন। চিকিৎসা সংক্রান্ত শব্দের প্রয়োজন নেই।",
      speak: "মাইক্রোফোন চাপুন এবং বলুন",
      listening: "শোনা হচ্ছে...",
      processing: "কণ্ঠস্বরকে টেক্সটে রূপান্তর করা হচ্ছে...",
      loading: "স্পিচ মডেল লোড হচ্ছে...",
      selected: "সাধারণ উপসর্গ",
      selectAll: "আপনার যে উপসর্গগুলি হচ্ছে সেগুলি বেছে নিন।",
      description: "আর কিছু বলতে চান?",
      placeholder: "গুরুত্বপূর্ণ মনে হলে অন্য কিছু বলুন...",
      continue: "এগিয়ে যান",
      back: "পেছনে",
      required: "দয়া করে অন্তত একটি উপসর্গ নির্বাচন করুন।",
      voiceNote:
        "আপনি স্বাভাবিকভাবে কথা বলতে পারেন এবং PranaSetu আপনার কণ্ঠকে টেক্সটে রূপান্তর করবে।",
    },

    ta: {
      title: "நீங்கள் என்ன உணர்கிறீர்கள்?",
      subtitle:
        "உங்கள் சொந்த வார்த்தைகளில் சொல்லலாம். மருத்துவ சொற்கள் தேவையில்லை.",
      speak: "மைக்ரோஃபோனை அழுத்தி சொல்லுங்கள்",
      listening: "கேட்கிறது...",
      processing: "குரல் உரையாக மாற்றப்படுகிறது...",
      loading: "ஸ்பீச் மாடல் ஏற்றப்படுகிறது...",
      selected: "பொதுவான அறிகுறிகள்",
      selectAll: "உங்களுக்கு இருக்கும் அறிகுறிகளைத் தேர்ந்தெடுக்கவும்.",
      description: "வேறு ஏதாவது சொல்ல விரும்புகிறீர்களா?",
      placeholder: "முக்கியமானதாகத் தோன்றும் வேறு எதையும் சொல்லுங்கள்...",
      continue: "தொடரவும்",
      back: "பின்னால்",
      required: "குறைந்தது ஒரு அறிகுறியையாவது தேர்ந்தெடுக்கவும்.",
      voiceNote:
        "நீங்கள் இயல்பாகப் பேசலாம், PranaSetu உங்கள் குரலை உரையாக மாற்றும்.",
    },
  };

  const currentText = text[language as SupportedLanguage] || text.en;

  // ======================================================
  // LOAD WHISPER
  // ======================================================

  async function loadWhisper() {
    if (whisperPipeline) {
      return whisperPipeline;
    }

    setIsLoadingModel(true);
    setModelProgress(0);
    setError("");

    try {
      const { pipeline } = await import("@huggingface/transformers");

      whisperPipeline = await pipeline(
        "automatic-speech-recognition",
        "Xenova/whisper-tiny",
        {
          dtype: "fp32",

          progress_callback: (progress: any) => {
            if (progress && typeof progress.progress === "number") {
              setModelProgress(Math.round(progress.progress));
            }
          },
        },
      );

      setModelProgress(100);

      return whisperPipeline;
    } catch (error) {
      console.error("Whisper loading error:", error);

      whisperPipeline = null;

      throw new Error(
        error instanceof Error
          ? error.message
          : "Unable to load the speech recognition model.",
      );
    } finally {
      setIsLoadingModel(false);
    }
  }

  // ======================================================
  // START RECORDING
  // ======================================================

  async function startRecording() {
    try {
      setError("");

      if (!supported) {
        setError("Your browser does not support microphone recording.");

        return;
      }

      await loadWhisper();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      mediaStreamRef.current = stream;

      audioChunksRef.current = [];

      let mimeType = "audio/webm";

      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/webm")) {
        mimeType = "audio/webm";
      } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
        mimeType = "audio/mp4";
      }

      const recorder = new MediaRecorder(stream, {
        mimeType,
      });

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);

        setError("An error occurred while recording.");

        setIsRecording(false);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());

        mediaStreamRef.current = null;

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType,
        });

        if (audioBlob.size === 0) {
          setError("No audio was recorded. Please try again.");

          return;
        }

        await transcribeAudio(audioBlob);
      };

      recorder.start();

      setIsRecording(true);
    } catch (error) {
      console.error("Recording error:", error);

      setIsRecording(false);

      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());

      mediaStreamRef.current = null;

      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setError(
          "Microphone permission was denied. Please allow microphone access and try again.",
        );
      } else {
        setError(
          error instanceof Error ? error.message : "Unable to start recording.",
        );
      }
    }
  }

  // ======================================================
  // STOP RECORDING
  // ======================================================

  function stopRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder) {
      setIsRecording(false);
      return;
    }

    if (recorder.state !== "inactive") {
      recorder.stop();
    }

    setIsRecording(false);
  }

  // ======================================================
  // AUTOMATICALLY DETECT COMMON SYMPTOMS
  // ======================================================

  function detectSymptoms(transcript: string) {
    const lower = transcript.toLowerCase();

    const detected: string[] = [];

    const keywords: Record<string, string[]> = {
      fever: ["fever", "बुखार", "ଜ୍ୱର", "జ్వరం", "জ্বর", "காய்ச்சல்"],

      cough: ["cough", "खांसी", "କାଶ", "దగ్గు", "কাশি", "இருமல்"],

      "chest-pain": [
        "chest pain",
        "सीने में दर्द",
        "ଛାତି ଯନ୍ତ୍ରଣା",
        "ఛాతీ నొప్పి",
        "বুকে ব্যথা",
        "மார்பு வலி",
      ],

      breathing: [
        "breathing",
        "breath",
        "shortness of breath",
        "सांस",
        "ଶ୍ୱାସ",
        "శ్వాస",
        "শ্বাস",
        "சுவாச",
      ],

      headache: [
        "headache",
        "सिरदर्द",
        "ମୁଣ୍ଡବିନ୍ଧା",
        "తలనొప్పి",
        "মাথাব্যথা",
        "தலைவலி",
      ],

      dizziness: [
        "dizziness",
        "dizzy",
        "चक्कर",
        "ମୁଣ୍ଡ ବୁଲାଇବା",
        "తల తిరగడం",
        "মাথা ঘোরা",
        "தலைச்சுற்றல்",
      ],

      "stomach-pain": [
        "stomach pain",
        "stomach ache",
        "पेट में दर्द",
        "ପେଟ ଯନ୍ତ୍ରଣା",
        "కడుపు నొప్పి",
        "পেটে ব্যথা",
        "வயிற்று வலி",
      ],

      vomiting: [
        "vomiting",
        "vomit",
        "उल्टी",
        "ବାନ୍ତି",
        "వాంతులు",
        "বমি",
        "வாந்தி",
      ],
    };

    for (const symptom of commonSymptoms) {
      const words = keywords[symptom.key] || [];

      if (words.some((word) => lower.includes(word.toLowerCase()))) {
        detected.push(symptom.key);
      }
    }

    if (detected.length > 0) {
      setSelectedSymptoms((current) =>
        Array.from(new Set([...current, ...detected])),
      );
    }
  }

  // ======================================================
  // TRANSCRIBE AUDIO
  // ======================================================

  async function transcribeAudio(audioBlob: Blob) {
    try {
      setIsTranscribing(true);
      setError("");

      const transcriber = await loadWhisper();

      if (!transcriber) {
        throw new Error("Speech recognition model is not available.");
      }

      const audioUrl = URL.createObjectURL(audioBlob);

      try {
        const result = await transcriber(audioUrl, {
          language: whisperLanguages[language],

          task: "transcribe",

          chunk_length_s: 30,

          stride_length_s: 5,
        });

        const transcript =
          typeof result?.text === "string" ? result.text.trim() : "";

        if (!transcript) {
          throw new Error(
            "No speech was detected. Please speak clearly and try again.",
          );
        }

        /*
         * Put the transcript into the
         * description box.
         */

        setDescription((current) => {
          if (!current.trim()) {
            return transcript;
          }

          return `${current.trim()} ${transcript}`;
        });

        /*
         * Automatically identify common
         * symptoms mentioned by the patient.
         */

        detectSymptoms(transcript);
      } finally {
        URL.revokeObjectURL(audioUrl);
      }
    } catch (error) {
      console.error("Transcription error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to transcribe your recording.",
      );
    } finally {
      setIsTranscribing(false);
    }
  }

  // ======================================================
  // SELECT SYMPTOM
  // ======================================================

  function toggleSymptom(key: string) {
    setSelectedSymptoms((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key],
    );

    setError("");
  }

  // ======================================================
  // CONTINUE
  // ======================================================

  function continueToVitals() {
    if (selectedSymptoms.length === 0 && !description.trim()) {
      setError(currentText.required);

      return;
    }

    sessionStorage.setItem(
      "pranaSetuSymptoms",
      JSON.stringify({
        selectedSymptoms,
        description: description.trim(),
      }),
    );

    window.location.href = "/assessment/patient/vitals";
  }

  // ======================================================
  // VOICE STATUS
  // ======================================================

  function voiceMessage() {
    if (isLoadingModel) {
      return `${currentText.loading} ${modelProgress}%`;
    }

    if (isTranscribing) {
      return currentText.processing;
    }

    if (isRecording) {
      return currentText.listening;
    }

    return currentText.speak;
  }

  // ======================================================
  // UI
  // ======================================================

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Header */}

      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() =>
              (window.location.href = "/assessment/patient/location")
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
          <div className="h-full w-full rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* Main */}

      <section className="mx-auto max-w-2xl px-6 py-12">
        {/* Title */}

        <div className="text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <MessageCircle size={30} />
          </div>

          <p className="text-sm font-medium text-emerald-400">
            {t.assessment.symptoms}
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            {currentText.title}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-slate-600 dark:text-slate-400">
            {currentText.subtitle}
          </p>
        </div>

        {/* =========================================
            VOICE SECTION
        ========================================= */}

        <div className="mt-10 rounded-3xl border border-emerald-400/20 bg-emerald-500/5 p-6 sm:p-8">
          <div className="text-center">
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isLoadingModel || isTranscribing || !supported}
              className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full transition ${
                isRecording
                  ? "animate-pulse bg-red-500 text-white"
                  : isLoadingModel || isTranscribing
                    ? "cursor-wait bg-slate-700 text-slate-600 dark:text-slate-400"
                    : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              }`}
            >
              {isLoadingModel || isTranscribing ? (
                <Loader2 size={34} className="animate-spin" />
              ) : isRecording ? (
                <Square size={30} />
              ) : (
                <Mic size={34} />
              )}
            </button>

            <h2 className="mt-5 text-lg font-semibold">{voiceMessage()}</h2>

            <p className="mt-2 text-xs text-slate-500">
              {currentText.voiceNote}
            </p>
          </div>

          {/* Model progress */}

          {isLoadingModel && (
            <div className="mx-auto mt-6 max-w-md">
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${modelProgress}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-center text-xs text-slate-600">
                The speech model is being downloaded. The first load may take
                some time.
              </p>
            </div>
          )}

          {/* Recording status */}

          {isRecording && (
            <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-center text-sm text-red-300">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-red-400" />

              {currentText.listening}
            </div>
          )}

          {/* Processing status */}

          {isTranscribing && (
            <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-center text-sm text-emerald-300">
              <Loader2 size={16} className="mr-2 inline animate-spin" />

              {currentText.processing}
            </div>
          )}
        </div>

        {/* =========================================
            COMMON SYMPTOMS
        ========================================= */}

        <div className="mt-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
          <h2 className="text-lg font-semibold">{currentText.selected}</h2>

          <p className="mt-1 text-sm text-slate-500">{currentText.selectAll}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {commonSymptoms.map((symptom) => {
              const selected = selectedSymptoms.includes(symptom.key);

              const symptomText =
                symptom[language as SupportedLanguage] || symptom.en;

              return (
                <button
                  key={symptom.key}
                  type="button"
                  onClick={() => toggleSymptom(symptom.key)}
                  className={`flex min-h-14 items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    selected
                      ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                      : "border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-white/20"
                  }`}
                >
                  <span>{symptomText}</span>

                  {selected && <Check size={17} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================
            DESCRIPTION
        ========================================= */}

        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6 sm:p-8">
          <label className="text-lg font-semibold">
            {currentText.description}
          </label>

          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);

              setError("");
            }}
            rows={5}
            placeholder={currentText.placeholder}
            className="mt-5 w-full resize-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-5 py-4 text-sm outline-none placeholder:text-slate-600 focus:border-emerald-400"
          />
        </div>

        {/* =========================================
            ERROR
        ========================================= */}

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-4 text-sm text-red-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {/* =========================================
            CONTINUE
        ========================================= */}

        <button
          type="button"
          onClick={continueToVitals}
          disabled={isRecording || isTranscribing || isLoadingModel}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {currentText.continue}

          <ArrowRight size={18} />
        </button>
      </section>
    </main>
  );
}
