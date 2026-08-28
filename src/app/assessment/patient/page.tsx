"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Mic,
  UserRound,
  Square,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

import { getTranslations, type Language } from "../../../translations";

// ==========================================
// WHISPER
// ==========================================

let whisperPipeline: any = null;

// Language names understood by Whisper
const whisperLanguages: Record<Language, string> = {
  en: "english",
  hi: "hindi",
  od: "odia",
  te: "telugu",
  bn: "bengali",
  ta: "tamil",
};

export default function PatientPage() {
  // ==========================================
  // STATE
  // ==========================================

  const [language, setLanguage] = useState<Language>("en");

  const [name, setName] = useState("");

  const [isRecording, setIsRecording] = useState(false);

  const [isTranscribing, setIsTranscribing] = useState(false);

  const [isLoadingModel, setIsLoadingModel] = useState(false);

  const [modelProgress, setModelProgress] = useState(0);

  const [error, setError] = useState("");

  const [supported, setSupported] = useState(true);

  // ==========================================
  // REFS
  // ==========================================

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const mediaStreamRef = useRef<MediaStream | null>(null);

  const audioChunksRef = useRef<Blob[]>([]);

  // ==========================================
  // LOAD SAVED LANGUAGE
  // ==========================================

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

      mediaStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  const t = getTranslations(language);

  // ==========================================
  // LOAD WHISPER
  // ==========================================

  async function loadWhisper() {
    // If already loaded, reuse it
    if (whisperPipeline) {
      return whisperPipeline;
    }

    setIsLoadingModel(true);
    setModelProgress(0);
    setError("");

    try {
      /*
       * Dynamic import is intentional.
       *
       * This keeps Transformers.js on the
       * client side and prevents it from
       * being loaded during the server build.
       */

      const { pipeline } = await import("@huggingface/transformers");

      whisperPipeline = await pipeline(
        "automatic-speech-recognition",
        "Xenova/whisper-tiny",
        {
          /*
           * Use FP32 instead of the default
           * quantized model.
           *
           * This avoids the ONNX
           * TransposeDQWeightsForMatMulNBits
           * error we encountered.
           */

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

  // ==========================================
  // START RECORDING
  // ==========================================

  async function startRecording() {
    try {
      setError("");

      if (!supported) {
        setError("Your browser does not support microphone recording.");

        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Microphone access is not available in this browser.");

        return;
      }

      /*
       * Load Whisper before recording.
       *
       * On the first use, the model may take
       * some time to download.
       */

      await loadWhisper();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      mediaStreamRef.current = stream;

      audioChunksRef.current = [];

      // ========================================
      // CHOOSE RECORDING FORMAT
      // ========================================

      let mimeType = "audio/webm";

      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/webm")) {
        mimeType = "audio/webm";
      } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
        mimeType = "audio/mp4";
      }

      // ========================================
      // CREATE RECORDER
      // ========================================

      const recorder = new MediaRecorder(stream, {
        mimeType,
      });

      mediaRecorderRef.current = recorder;

      // ========================================
      // AUDIO DATA
      // ========================================

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      // ========================================
      // RECORDER ERROR
      // ========================================

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);

        setError("An error occurred while recording.");

        setIsRecording(false);
      };

      // ========================================
      // RECORDER STOP
      // ========================================

      recorder.onstop = async () => {
        // Stop microphone tracks
        stream.getTracks().forEach((track) => {
          track.stop();
        });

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

      // Start recording
      recorder.start();

      setIsRecording(true);
    } catch (error) {
      console.error("Recording error:", error);

      setIsRecording(false);

      mediaStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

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

  // ==========================================
  // STOP RECORDING
  // ==========================================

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

  // ==========================================
  // TRANSCRIBE AUDIO
  // ==========================================

  async function transcribeAudio(audioBlob: Blob) {
    try {
      setIsTranscribing(true);
      setError("");

      const transcriber = await loadWhisper();

      if (!transcriber) {
        throw new Error("Speech recognition model is not available.");
      }

      /*
       * Convert the recorded Blob into
       * a temporary browser URL.
       */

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

        // Put transcription into input
        setName(transcript);
      } finally {
        // Clean up temporary URL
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

  // ==========================================
  // CONTINUE TO AGE
  // ==========================================

  function continueToAge() {
    if (!name.trim()) {
      alert(
        language === "hi"
          ? "कृपया अपना नाम दर्ज करें।"
          : language === "od"
            ? "ଦୟାକରି ଆପଣଙ୍କ ନାମ ଦିଅନ୍ତୁ।"
            : language === "te"
              ? "దయచేసి మీ పేరు నమోదు చేయండి."
              : language === "bn"
                ? "দয়া করে আপনার নাম লিখুন।"
                : language === "ta"
                  ? "தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்."
                  : "Please enter your name.",
      );

      return;
    }

    sessionStorage.setItem("pranaSetuPatientName", name.trim());

    window.location.href = "/assessment/patient/age";
  }

  // ==========================================
  // VOICE STATUS
  // ==========================================

  function voiceMessage() {
    if (isLoadingModel) {
      return `Loading speech model... ${modelProgress}%`;
    }

    if (isTranscribing) {
      return "Converting speech to text...";
    }

    if (isRecording) {
      return "Recording... tap the button to stop";
    }

    if (!supported) {
      return "Microphone recording is not supported";
    }

    switch (language) {
      case "hi":
        return "बोलने के लिए माइक्रोफोन दबाएं";

      case "od":
        return "କହିବା ପାଇଁ ମାଇକ୍ରୋଫୋନ୍ ଦବାନ୍ତୁ";

      case "te":
        return "మాట్లాడటానికి మైక్రోఫోన్ నొక్కండి";

      case "bn":
        return "কথা বলতে মাইক্রোফোন চাপুন";

      case "ta":
        return "பேச மைக்ரோஃபோனை அழுத்தவும்";

      default:
        return "Tap the microphone to speak";
    }
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* ====================================
          HEADER
      ==================================== */}

      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link
            href="/assessment"
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />

            {t.roleSelection.changeLanguage}
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <span className="font-semibold">Prana-setu</span>
          </div>
        </div>
      </header>

      {/* ====================================
          PROGRESS
      ==================================== */}

      <div className="mx-auto max-w-2xl px-6 pt-8">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="text-emerald-400">01</span>

          <span>02</span>

          <span>03</span>

          <span>04</span>

          <span>05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* ====================================
          MAIN CONTENT
      ==================================== */}

      <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col justify-center px-6 py-12">
        {/* ==================================
            TITLE
        ================================== */}

        <div className="text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <UserRound size={30} />
          </div>

          <p className="text-sm font-medium text-emerald-400">
            {t.assessment.patient}
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            {language === "hi"
              ? "आपका नाम क्या है?"
              : language === "od"
                ? "ଆପଣଙ୍କ ନାମ କଣ?"
                : language === "te"
                  ? "మీ పేరు ఏమిటి?"
                  : language === "bn"
                    ? "আপনার নাম কী?"
                    : language === "ta"
                      ? "உங்கள் பெயர் என்ன?"
                      : "What should we call you?"}
          </h1>

          <p className="mx-auto mt-4 max-w-md text-slate-600 dark:text-slate-400">
            {language === "hi"
              ? "आप अपना नाम बोल सकते हैं या नीचे टाइप कर सकते हैं।"
              : language === "od"
                ? "ଆପଣ ନିଜ ନାମ କହିପାରିବେ କିମ୍ବା ତଳେ ଲେଖିପାରିବେ।"
                : language === "te"
                  ? "మీరు మీ పేరు చెప్పవచ్చు లేదా క్రింద టైప్ చేయవచ్చు."
                  : language === "bn"
                    ? "আপনি আপনার নাম বলতে পারেন অথবা নিচে টাইপ করতে পারেন।"
                    : language === "ta"
                      ? "நீங்கள் உங்கள் பெயரைச் சொல்லலாம் அல்லது கீழே தட்டச்சு செய்யலாம்."
                      : "You can say your name or type it below."}
          </p>
        </div>

        {/* ==================================
            MICROPHONE
        ================================== */}

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isLoadingModel || isTranscribing || !supported}
            aria-label={isRecording ? "Stop recording" : "Start recording"}
            className={`flex h-24 w-24 items-center justify-center rounded-full transition ${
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
        </div>

        {/* Voice status */}

        <p className="mt-4 text-center text-sm text-slate-500">
          {voiceMessage()}
        </p>

        {/* ==================================
            MODEL DOWNLOAD PROGRESS
        ================================== */}

        {isLoadingModel && (
          <div className="mx-auto mt-5 w-full max-w-md">
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{
                  width: `${modelProgress}%`,
                }}
              />
            </div>

            <p className="mt-2 text-center text-xs text-slate-600">
              The speech model is being downloaded. The first load may take some
              time.
            </p>
          </div>
        )}

        {/* ==================================
            ERROR
        ================================== */}

        {error && (
          <div className="mx-auto mt-5 flex max-w-md items-start gap-3 rounded-2xl border border-red-400/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <p>{error}</p>
          </div>
        )}

        {/* ==================================
            TEXT INPUT
        ================================== */}

        <div className="mx-auto mt-10 w-full max-w-md">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isTranscribing}
            placeholder={
              language === "hi"
                ? "अपना नाम लिखें"
                : language === "od"
                  ? "ଆପଣଙ୍କ ନାମ ଲେଖନ୍ତୁ"
                  : language === "te"
                    ? "మీ పేరు టైప్ చేయండి"
                    : language === "bn"
                      ? "আপনার নাম লিখুন"
                      : language === "ta"
                        ? "உங்கள் பெயரை உள்ளிடவும்"
                        : "Type your name"
            }
            className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-5 py-4 text-center outline-none transition placeholder:text-slate-600 focus:border-emerald-400 disabled:opacity-50"
          />

          {/* Continue */}

          <button
            type="button"
            onClick={continueToAge}
            disabled={isTranscribing || isLoadingModel}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {language === "hi"
              ? "आगे बढ़ें"
              : language === "od"
                ? "ଆଗକୁ ବଢ଼ନ୍ତୁ"
                : language === "te"
                  ? "కొనసాగించండి"
                  : language === "bn"
                    ? "এগিয়ে যান"
                    : language === "ta"
                      ? "தொடரவும்"
                      : "Continue"}

            <ArrowRight size={18} />
          </button>
        </div>

        {/* ==================================
            FOOTER NOTE
        ================================== */}

        <p className="mx-auto mt-8 max-w-md text-center text-xs leading-5 text-slate-600">
          Voice transcription runs locally in your browser using Whisper. No
          OpenAI API key or paid transcription service is required.
        </p>
      </section>
    </main>
  );
}
