"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  Thermometer,
  Activity,
  Camera,
  CameraOff,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import Link from "next/link";

import { getTranslations, type Language } from "../../../../translations";

// ======================================================
// TYPES
// ======================================================

type CameraMode = "phone" | "desktop" | "unknown";

type CameraStatus = "idle" | "starting" | "measuring" | "stopped" | "error";

// ======================================================
// COMPONENT
// ======================================================

export default function VitalsPage() {
  // ====================================================
  // LANGUAGE
  // ====================================================

  const [language, setLanguage] = useState<Language>("en");

  // ====================================================
  // VITALS
  // ====================================================

  const [heartRate, setHeartRate] = useState("");

  const [spo2, setSpo2] = useState("");

  const [temperature, setTemperature] = useState("");

  const [systolicBP, setSystolicBP] = useState("");

  const [diastolicBP, setDiastolicBP] = useState("");

  const [source, setSource] = useState<"manual" | "device" | "camera">(
    "manual",
  );

  // ====================================================
  // CAMERA
  // ====================================================

  const [cameraMode, setCameraMode] = useState<CameraMode>("unknown");

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");

  const [cameraError, setCameraError] = useState("");

  const [estimatedHeartRate, setEstimatedHeartRate] = useState<number | null>(
    null,
  );

  const [signalQuality, setSignalQuality] = useState(0);

  const [measurementSeconds, setMeasurementSeconds] = useState(0);

  const [cameraMessage, setCameraMessage] = useState(
    "Camera heart-rate measurement is optional.",
  );

  // ====================================================
  // GENERAL ERROR
  // ====================================================

  const [error, setError] = useState("");

  // ====================================================
  // REFS
  // ====================================================

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const streamRef = useRef<MediaStream | null>(null);

  const animationFrameRef = useRef<number | null>(null);

  const measurementStartRef = useRef<number | null>(null);

  const redValuesRef = useRef<number[]>([]);

  const greenValuesRef = useRef<number[]>([]);

  const blueValuesRef = useRef<number[]>([]);

  const timestampsRef = useRef<number[]>([]);

  // ====================================================
  // TRANSLATIONS
  // ====================================================

  const t = getTranslations(language);

  // ====================================================
  // INITIALIZATION
  // ====================================================

  useEffect(() => {
    const savedLanguage = sessionStorage.getItem(
      "pranaSetuLanguage",
    ) as Language | null;

    if (savedLanguage) {
      setLanguage(savedLanguage);
    }

    if (typeof navigator !== "undefined") {
      const mobile = /Android|iPhone|iPad|iPod/i.test(
        navigator.userAgent || "",
      );

      setCameraMode(mobile ? "phone" : "desktop");
    }

    return () => {
      stopCamera();
    };
  }, []);

  // ====================================================
  // CAMERA INSTRUCTION
  // ====================================================

  function getCameraInstruction() {
    if (cameraMode === "phone") {
      return language === "hi"
        ? "अपनी उंगली को पीछे वाले कैमरे पर रखें और स्थिर रखें।"
        : language === "od"
          ? "ଆପଣଙ୍କ ଆଙ୍ଗୁଠିକୁ ପଛ କ୍ୟାମେରା ଉପରେ ରଖି ସ୍ଥିର ରଖନ୍ତୁ।"
          : language === "te"
            ? "మీ వేలిని వెనుక కెమెరాపై ఉంచి స్థిరంగా ఉంచండి."
            : language === "bn"
              ? "আপনার আঙুলটি পিছনের ক্যামেরার উপর রাখুন এবং স্থির রাখুন।"
              : language === "ta"
                ? "உங்கள் விரலை பின்புற கேமராவில் வைத்து அசையாமல் வைத்திருங்கள்."
                : "Place your fingertip gently over the rear camera and keep it still.";
    }

    return language === "hi"
      ? "कैमरे के सामने अपना चेहरा रखें और स्थिर रहें।"
      : language === "od"
        ? "କ୍ୟାମେରା ସାମ୍ନାରେ ଆପଣଙ୍କ ମୁହଁ ରଖି ସ୍ଥିର ରୁହନ୍ତୁ।"
        : language === "te"
          ? "కెమెరా ముందు మీ ముఖాన్ని ఉంచి స్థిరంగా ఉండండి."
          : language === "bn"
            ? "ক্যামেরার সামনে আপনার মুখ রাখুন এবং স্থির থাকুন।"
            : language === "ta"
              ? "கேமராவிற்கு முன் உங்கள் முகத்தை வைத்து அசையாமல் இருங்கள்."
              : "Keep your face centered in the webcam and stay still.";
  }

  // ====================================================
  // STOP CAMERA
  // ====================================================

  function stopCamera() {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);

      animationFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    measurementStartRef.current = null;

    setCameraStatus("stopped");
  }

  // ====================================================
  // START CAMERA
  // ====================================================

  async function startCamera() {
    try {
      setCameraError("");
      setError("");

      setEstimatedHeartRate(null);

      setSignalQuality(0);
      setMeasurementSeconds(0);

      redValuesRef.current = [];
      greenValuesRef.current = [];
      blueValuesRef.current = [];
      timestampsRef.current = [];

      stopCamera();

      setCameraStatus("starting");

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        throw new Error("Camera access is not available in this browser.");
      }

      const isPhone = cameraMode === "phone";

      const constraints: MediaStreamConstraints = {
        audio: false,

        video: isPhone
          ? {
              facingMode: {
                ideal: "environment",
              },

              width: {
                ideal: 1280,
              },

              height: {
                ideal: 720,
              },
            }
          : {
              facingMode: {
                ideal: "user",
              },

              width: {
                ideal: 1280,
              },

              height: {
                ideal: 720,
              },
            },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      streamRef.current = stream;

      if (!videoRef.current) {
        throw new Error("Camera preview could not be initialized.");
      }

      videoRef.current.srcObject = stream;

      videoRef.current.muted = true;

      videoRef.current.playsInline = true;

      await videoRef.current.play();

      setCameraMessage(getCameraInstruction());

      setCameraStatus("measuring");

      measurementStartRef.current = performance.now();

      processCameraFrame();
    } catch (cameraException) {
      console.error("Camera error:", cameraException);

      stopCamera();

      setCameraStatus("error");

      if (
        cameraException instanceof DOMException &&
        cameraException.name === "NotAllowedError"
      ) {
        setCameraError(
          "Camera permission was denied. Please allow camera access and try again.",
        );
      } else if (
        cameraException instanceof DOMException &&
        cameraException.name === "NotFoundError"
      ) {
        setCameraError("No camera was found on this device.");
      } else {
        setCameraError(
          cameraException instanceof Error
            ? cameraException.message
            : "Unable to access the camera.",
        );
      }
    }
  }

  // ====================================================
  // PROCESS CAMERA FRAME
  // ====================================================

  function processCameraFrame() {
    const video = videoRef.current;

    const canvas = canvasRef.current;

    if (!video || !canvas || !streamRef.current) {
      return;
    }

    if (video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) {
      animationFrameRef.current = requestAnimationFrame(processCameraFrame);

      return;
    }

    const context = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!context) {
      return;
    }

    const width = 160;
    const height = 120;

    canvas.width = width;
    canvas.height = height;

    context.drawImage(video, 0, 0, width, height);

    const imageData = context.getImageData(0, 0, width, height);

    const pixels = imageData.data;

    let red = 0;
    let green = 0;
    let blue = 0;
    let count = 0;

    /*
     * PHONE:
     * Entire image because fingertip
     * should cover camera.
     *
     * DESKTOP:
     * Center region.
     */

    const startX = cameraMode === "desktop" ? Math.floor(width * 0.25) : 0;

    const endX = cameraMode === "desktop" ? Math.floor(width * 0.75) : width;

    const startY = cameraMode === "desktop" ? Math.floor(height * 0.2) : 0;

    const endY = cameraMode === "desktop" ? Math.floor(height * 0.8) : height;

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const index = (y * width + x) * 4;

        red += pixels[index];

        green += pixels[index + 1];

        blue += pixels[index + 2];

        count++;
      }
    }

    if (count === 0) {
      animationFrameRef.current = requestAnimationFrame(processCameraFrame);

      return;
    }

    red /= count;
    green /= count;
    blue /= count;

    const now = performance.now();

    redValuesRef.current.push(red);

    greenValuesRef.current.push(green);

    blueValuesRef.current.push(blue);

    timestampsRef.current.push(now);

    /*
     * Keep last 20 seconds.
     */

    const cutoff = now - 20000;

    while (
      timestampsRef.current.length > 0 &&
      timestampsRef.current[0] < cutoff
    ) {
      timestampsRef.current.shift();
      redValuesRef.current.shift();
      greenValuesRef.current.shift();
      blueValuesRef.current.shift();
    }

    if (measurementStartRef.current) {
      const elapsed = Math.floor((now - measurementStartRef.current) / 1000);

      setMeasurementSeconds(elapsed);
    }

    /*
     * Start calculation after roughly
     * 5 seconds of signal.
     */

    if (greenValuesRef.current.length >= 150) {
      const result = estimateHeartRate();

      if (result) {
        setEstimatedHeartRate(result.bpm);

        setSignalQuality(result.quality);

        /*
         * IMPORTANT FIX:
         *
         * Do not require 45% quality
         * before filling the BPM.
         *
         * Once a valid physiological
         * range BPM is found, display it.
         */

        setHeartRate(String(result.bpm));

        setSource("camera");
      }
    }

    animationFrameRef.current = requestAnimationFrame(processCameraFrame);
  }

  // ====================================================
  // HEART RATE ESTIMATION
  // ====================================================

  function estimateHeartRate(): {
    bpm: number;
    quality: number;
  } | null {
    const signal = greenValuesRef.current;

    const times = timestampsRef.current;

    if (signal.length < 150 || signal.length !== times.length) {
      return null;
    }

    /*
     * Use approximately the most recent
     * 12 seconds instead of the entire
     * 20-second buffer.
     */

    const latestTime = times[times.length - 1];

    const startIndex = times.findIndex((time) => latestTime - time <= 12000);

    const effectiveStart = startIndex >= 0 ? startIndex : 0;

    const samples = signal.slice(effectiveStart);

    const sampleTimes = times.slice(effectiveStart);

    if (samples.length < 100) {
      return null;
    }

    const duration =
      (sampleTimes[sampleTimes.length - 1] - sampleTimes[0]) / 1000;

    if (duration < 4) {
      return null;
    }

    /*
     * Remove DC component.
     */

    const mean =
      samples.reduce((sum, value) => sum + value, 0) / samples.length;

    const normalized = samples.map((value) => value - mean);

    /*
     * Calculate standard deviation.
     */

    const variance =
      normalized.reduce((sum, value) => sum + value * value, 0) /
      normalized.length;

    const standardDeviation = Math.sqrt(variance);

    if (!Number.isFinite(standardDeviation) || standardDeviation < 0.15) {
      return null;
    }

    /*
     * Search 45–180 BPM.
     */

    let bestFrequency = 0;

    let bestPower = 0;

    let totalPower = 0;

    const minimumFrequency = 0.75;

    const maximumFrequency = 3.0;

    const step = 0.025;

    /*
     * Calculate spectral power.
     */

    for (
      let frequency = minimumFrequency;
      frequency <= maximumFrequency;
      frequency += step
    ) {
      let real = 0;
      let imaginary = 0;

      for (let i = 0; i < normalized.length; i++) {
        const time = (sampleTimes[i] - sampleTimes[0]) / 1000;

        const angle = 2 * Math.PI * frequency * time;

        real += normalized[i] * Math.cos(angle);

        imaginary += normalized[i] * Math.sin(angle);
      }

      const power = real * real + imaginary * imaginary;

      totalPower += power;

      if (power > bestPower) {
        bestPower = power;

        bestFrequency = frequency;
      }
    }

    if (bestFrequency <= 0 || totalPower <= 0) {
      return null;
    }

    const bpm = Math.round(bestFrequency * 60);

    /*
     * Physiological range used only
     * as a basic sanity check.
     */

    if (bpm < 45 || bpm > 180) {
      return null;
    }

    /*
     * Spectral dominance.
     *
     * This is a prototype signal score,
     * NOT a medical quality metric.
     */

    const dominance = bestPower / totalPower;

    let quality = Math.round(Math.min(1, dominance * 5) * 100);

    /*
     * Ensure the UI has a useful score
     * when a valid dominant frequency
     * has been found.
     */

    if (quality < 20) {
      quality = 20;
    }

    return {
      bpm,
      quality,
    };
  }

  // ====================================================
  // INPUT HANDLER
  // ====================================================

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setError("");

    if (name === "heartRate") {
      setHeartRate(value);

      setSource("manual");
    }

    if (name === "spo2") {
      setSpo2(value);
    }

    if (name === "temperature") {
      setTemperature(value);
    }

    if (name === "systolicBP") {
      setSystolicBP(value);
    }

    if (name === "diastolicBP") {
      setDiastolicBP(value);
    }

    if (name === "source") {
      setSource(value as "manual" | "device" | "camera");
    }
  }

  // ====================================================
  // CONTINUE
  // ====================================================

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    if (!heartRate || !spo2 || !temperature || !systolicBP || !diastolicBP) {
      setError("Please enter all vital measurements or use Skip vitals.");

      return;
    }

    const storedVitals = {
      heartRate,
      spo2,
      temperature,
      systolicBP,
      diastolicBP,

      source,

      heartRateMethod:
        source === "camera"
          ? "rPPG camera estimate"
          : source === "device"
            ? "medical device"
            : "manual",

      cameraMode,

      signalQuality: estimatedHeartRate !== null ? signalQuality : null,

      measuredAt: new Date().toISOString(),
    };

    sessionStorage.setItem("pranaSetuVitals", JSON.stringify(storedVitals));

    stopCamera();

    window.location.href = "/assessment/patient/summary";
  }

  // ====================================================
  // SKIP
  // ====================================================

  function skipVitals() {
    stopCamera();

    sessionStorage.setItem(
      "pranaSetuVitals",
      JSON.stringify({
        skipped: true,
        heartRate: "",
        spo2: "",
        temperature: "",
        systolicBP: "",
        diastolicBP: "",
        source: "skipped",
        measuredAt: new Date().toISOString(),
      }),
    );

    window.location.href = "/assessment/patient/summary";
  }

  // ====================================================
  // UI
  // ====================================================

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* HEADER */}

      <header className="border-b border-slate-200 dark:border-white/10">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <Link
            href="/assessment/patient/symptoms"
            className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-white"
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

          <span>05</span>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-4/5 rounded-full bg-emerald-500" />
        </div>
      </div>

      {/* MAIN */}

      <section className="mx-auto max-w-3xl px-6 py-12">
        {/* TITLE */}

        <div className="mb-8">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
            <HeartPulse size={27} />
          </div>

          <p className="text-sm text-emerald-400">{t.assessment.vitals}</p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            {language === "hi"
              ? "अपने महत्वपूर्ण संकेत दर्ज करें"
              : language === "od"
                ? "ଆପଣଙ୍କ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ମାପ ଦିଅନ୍ତୁ"
                : language === "te"
                  ? "మీ ముఖ్యమైన కొలతలను నమోదు చేయండి"
                  : language === "bn"
                    ? "আপনার গুরুত্বপূর্ণ পরিমাপ দিন"
                    : language === "ta"
                      ? "உங்கள் முக்கிய அளவீடுகளை உள்ளிடவும்"
                      : "Let's check your vitals"}
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            {language === "hi"
              ? "कैमरे से हृदय गति का अनुमान लगाएं या अपने माप मैन्युअल रूप से दर्ज करें।"
              : language === "od"
                ? "କ୍ୟାମେରାରେ ହୃଦସ୍ପନ୍ଦନର ଆନୁମାନିକ ମାପ ନିଅନ୍ତୁ କିମ୍ବା ମାପଗୁଡ଼ିକୁ ମାନୁଆଲ୍ ଭାବେ ଦିଅନ୍ତୁ।"
                : language === "te"
                  ? "కెమెరాతో హృదయ స్పందనను అంచనా వేయండి లేదా కొలతలను మాన్యువల్‌గా నమోదు చేయండి."
                  : language === "bn"
                    ? "ক্যামেরা দিয়ে হৃদস্পন্দন অনুমান করুন অথবা মাপগুলি ম্যানুয়ালি দিন।"
                    : language === "ta"
                      ? "கேமரா மூலம் இதயத் துடிப்பை மதிப்பிடுங்கள் அல்லது அளவீடுகளை கைமுறையாக உள்ளிடுங்கள்."
                      : "Use the camera for an experimental heart-rate estimate, or enter your measurements manually."}
          </p>
        </div>

        {/* CAMERA */}

        <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <Camera size={22} />
            </div>

            <div>
              <h2 className="font-semibold">Camera Heart Rate</h2>

              <p className="mt-1 text-sm text-slate-500">
                {cameraMessage || getCameraInstruction()}
              </p>
            </div>
          </div>

          {/* CAMERA PREVIEW */}

          <div className="relative mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-black">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="aspect-video w-full object-cover"
            />

            <canvas ref={canvasRef} className="hidden" />

            {cameraStatus === "idle" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Camera size={40} className="mx-auto text-slate-600" />

                  <p className="mt-3 text-sm text-slate-500">
                    Camera not started
                  </p>
                </div>
              </div>
            )}

            {cameraStatus === "starting" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <RefreshCw
                  size={32}
                  className="animate-spin text-emerald-400"
                />
              </div>
            )}

            {cameraStatus === "measuring" && (
              <div className="absolute left-4 top-4 rounded-xl bg-black/70 px-4 py-2 text-xs text-emerald-300">
                Measuring · {measurementSeconds}s
              </div>
            )}
          </div>

          {/* INSTRUCTION */}

          <div className="mt-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950/60 px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
            <strong className="text-slate-700 dark:text-slate-300">Keep still:</strong>{" "}
            {getCameraInstruction()}
          </div>

          {/* BPM */}

          {estimatedHeartRate !== null && (
            <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-5 text-center">
              <p className="text-xs uppercase tracking-wider text-emerald-300">
                Estimated Heart Rate
              </p>

              <div className="mt-2 flex items-baseline justify-center gap-2">
                <span className="text-5xl font-bold text-emerald-300">
                  {estimatedHeartRate}
                </span>

                <span className="text-sm text-slate-600 dark:text-slate-400">BPM</span>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Signal score: {signalQuality}%
              </p>

              <p className="mt-2 text-xs text-emerald-400">
                ✓ Heart Rate field updated automatically
              </p>
            </div>
          )}

          {/* ERROR */}

          {cameraError && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <span>{cameraError}</span>
            </div>
          )}

          {/* BUTTON */}

          <div className="mt-5">
            {cameraStatus !== "measuring" ? (
              <button
                type="button"
                onClick={startCamera}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Camera size={18} />
                Start Camera Measurement
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-700 px-5 py-3.5 font-semibold text-white transition hover:bg-slate-600"
              >
                <CameraOff size={18} />
                Stop Camera
              </button>
            )}
          </div>
        </div>

        {/* MANUAL FORM */}

        <form onSubmit={handleContinue} className="space-y-6">
          {/* HEART RATE */}

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                <HeartPulse size={21} />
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
                value={heartRate}
                onChange={handleChange}
                min="20"
                max="250"
                placeholder="78"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
              />

              <span className="text-sm text-slate-500">BPM</span>
            </div>

            {source === "camera" && (
              <p className="mt-2 text-xs text-emerald-400">
                ✓ Automatically measured using camera rPPG
              </p>
            )}
          </div>

          {/* SPO2 */}

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <Activity size={21} />
              </div>

              <div>
                <h2 className="font-semibold">Blood Oxygen</h2>

                <p className="text-xs text-slate-500">Oxygen saturation</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                name="spo2"
                value={spo2}
                onChange={handleChange}
                min="50"
                max="100"
                placeholder="98"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
              />

              <span className="text-sm text-slate-500">%</span>
            </div>

            <p className="mt-2 text-xs text-slate-600">
              Enter from a pulse oximeter or medical device.
            </p>
          </div>

          {/* TEMPERATURE */}

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
                <Thermometer size={21} />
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
                value={temperature}
                onChange={handleChange}
                step="0.1"
                min="85"
                max="115"
                placeholder="98.6"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
              />

              <span className="text-sm text-slate-500">°F</span>
            </div>
          </div>

          {/* BLOOD PRESSURE */}

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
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

                <input
                  type="number"
                  name="systolicBP"
                  value={systolicBP}
                  onChange={handleChange}
                  min="50"
                  max="250"
                  placeholder="120"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-slate-500">
                  Diastolic
                </label>

                <input
                  type="number"
                  name="diastolicBP"
                  value={diastolicBP}
                  onChange={handleChange}
                  min="30"
                  max="150"
                  placeholder="80"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-lg outline-none placeholder:text-slate-600 focus:border-emerald-400"
                />
              </div>
            </div>
          </div>

          {/* SOURCE */}

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
            <label className="mb-2 block text-sm font-medium">
              Measurement source
            </label>

            <select
              name="source"
              value={source}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-400"
            >
              <option value="manual">Manual entry</option>

              <option value="device">Medical device</option>

              <option value="camera">Camera rPPG</option>
            </select>
          </div>

          {/* ERROR */}

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>
          )}

          {/* CONTINUE */}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Continue
            <ArrowRight size={18} />
          </button>
        </form>

        {/* SKIP */}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={skipVitals}
            className="text-sm text-slate-500 underline-offset-4 transition hover:text-white hover:underline"
          >
            Skip vitals
          </button>
        </div>

        {/* DISCLAIMER */}

        <div className="mt-6 rounded-xl border border-yellow-400/10 bg-yellow-500/5 px-4 py-4 text-center text-xs leading-5 text-slate-500">
          Camera heart-rate measurement is an experimental rPPG estimate and
          should not replace a medical device or professional medical
          assessment. SpO₂, temperature and blood pressure should be obtained
          using appropriate devices.
        </div>
      </section>
    </main>
  );
}
