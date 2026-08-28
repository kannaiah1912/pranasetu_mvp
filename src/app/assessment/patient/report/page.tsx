"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  HeartPulse,
  UserRound,
  Save,
  Loader2,
  Stethoscope,
} from "lucide-react";

import { getTranslations, type Language } from "../../../../translations";

type PossibleCondition = {
  name: string;
  confidence: "low" | "moderate" | "high";
  reason: string;
};

type SymptomsData = {
  selectedSymptoms?: string[];
  description?: string;
};

type VitalsData = {
  skipped?: boolean;
  heartRate?: string;
  spo2?: string;
  temperature?: string;
  systolicBP?: string;
  diastolicBP?: string;
  source?: string;
};

export default function ReportPage() {
  const [language, setLanguage] = useState<Language>("en");

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");

  const [triage, setTriage] = useState("moderate");
  const [triageReason, setTriageReason] = useState("");
  const [recommendationText, setRecommendationText] = useState("");

  const [possibleConditions, setPossibleConditions] = useState<
    PossibleCondition[]
  >([]);

  const [symptoms, setSymptoms] = useState<SymptomsData>({
    selectedSymptoms: [],
    description: "",
  });

  const [vitals, setVitals] = useState<VitalsData>({
    skipped: true,
  });

  const [doctorNotes, setDoctorNotes] = useState("");
  const [doctorReviewDate, setDoctorReviewDate] = useState("");
  const [assessmentStatus, setAssessmentStatus] = useState("new");

  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  // ======================================================
  // LOAD REPORT DATA
  // ======================================================

  useEffect(() => {
    async function loadReportData() {
      const savedLanguage = sessionStorage.getItem(
        "pranaSetuLanguage",
      ) as Language | null;

      if (savedLanguage) {
        setLanguage(savedLanguage);
      }

      setName(sessionStorage.getItem("pranaSetuPatientName") || "");

      setAge(sessionStorage.getItem("pranaSetuPatientAge") || "");

      setGender(sessionStorage.getItem("pranaSetuPatientGender") || "");

      setLocation(sessionStorage.getItem("pranaSetuPatientLocation") || "");

      setTriage(sessionStorage.getItem("pranaSetuTriageLevel") || "moderate");

      // --------------------------------------------------
      // Load symptoms
      // --------------------------------------------------

      try {
        const savedSymptoms = sessionStorage.getItem("pranaSetuSymptoms");

        if (savedSymptoms) {
          setSymptoms(JSON.parse(savedSymptoms));
        }
      } catch (error) {
        console.error("Failed to load symptoms:", error);
      }

      // --------------------------------------------------
      // Load vitals
      // --------------------------------------------------

      try {
        const savedVitals = sessionStorage.getItem("pranaSetuVitals");

        if (savedVitals) {
          setVitals(JSON.parse(savedVitals));
        }
      } catch (error) {
        console.error("Failed to load vitals:", error);
      }

      // --------------------------------------------------
      // Load triage / AI data
      // --------------------------------------------------

      try {
        const savedTriage = sessionStorage.getItem("pranaSetuTriage");

        if (savedTriage) {
          const parsed = JSON.parse(savedTriage);

          setTriageReason(parsed.reason || "");

          setRecommendationText(parsed.recommendation || "");

          setPossibleConditions(
            Array.isArray(parsed.possibleConditions)
              ? parsed.possibleConditions
              : [],
          );
        }
      } catch (error) {
        console.error("Failed to load triage:", error);
      }

      // --------------------------------------------------
      // Load saved MongoDB assessment
      // --------------------------------------------------

      try {
        const assessmentId = sessionStorage.getItem("pranaSetuAssessmentId");

        if (assessmentId) {
          setSaved(true);

          const response = await fetch(`/api/assessments/${assessmentId}`, {
            cache: "no-store",
          });

          if (response.ok) {
            const data = await response.json();

            if (data.success && data.assessment) {
              const assessment = data.assessment;

              // Doctor review
              setDoctorNotes(assessment.doctorNotes || "");

              setDoctorReviewDate(assessment.doctorNotesUpdatedAt || "");

              setAssessmentStatus(assessment.status || "new");

              // Triage
              if (assessment.triageLevel) {
                setTriage(assessment.triageLevel);
              }

              if (assessment.triageReason) {
                setTriageReason(assessment.triageReason);
              }

              if (assessment.triageRecommendation) {
                setRecommendationText(assessment.triageRecommendation);
              }

              // AI possible conditions
              if (Array.isArray(assessment.possibleConditions)) {
                setPossibleConditions(assessment.possibleConditions);
              }

              // Symptoms
              if (assessment.symptoms) {
                setSymptoms(assessment.symptoms);
              }

              // Vitals
              if (assessment.vitals) {
                setVitals(assessment.vitals);
              }

              // Patient
              if (assessment.patient) {
                setName(assessment.patient.name || "");

                setAge(assessment.patient.age || "");

                setGender(assessment.patient.gender || "");

                setLocation(assessment.patient.location || "");
              }
            }
          }
        }
      } catch (error) {
        console.error("Report data loading error:", error);
      }
    }

    loadReportData();
  }, []);

  const t = getTranslations(language);

  // ======================================================
  // TEXT
  // ======================================================

  const text = {
    en: {
      title: "Your assessment report",

      subtitle:
        "Here is a summary of the information collected during your assessment.",

      complete: "Assessment completed",

      patient: "Patient information",

      health: "Health assessment",

      priority: "Priority",

      recommendation: "Recommendation",

      moderate: "Needs attention",

      low: "Low priority",

      high: "High priority",

      emergency: "Emergency",

      moderateRecommendation:
        "Consider speaking with a healthcare professional about your symptoms.",

      lowRecommendation:
        "Continue monitoring your symptoms and seek care if they worsen.",

      highRecommendation:
        "Please seek medical evaluation as soon as reasonably possible.",

      emergencyRecommendation:
        "Seek emergency medical care immediately if you are experiencing severe or worsening symptoms.",

      name: "Name",

      age: "Age",

      gender: "Gender",

      location: "Location",

      years: "years",

      nextSteps: "What happens next?",

      nextStepsText:
        "Your assessment can be reviewed by a healthcare professional. This report is intended to support, not replace, professional medical judgment.",

      download: "Download report",

      home: "Back to home",

      disclaimer:
        "This report is an initial screening summary and is not a medical diagnosis.",

      notProvided: "Not provided",

      save: "Save Assessment",

      saving: "Saving...",

      saved: "Saved to PranaSetu",

      saveError: "We couldn't save your assessment. Please try again.",
    },

    hi: {
      title: "आपकी मूल्यांकन रिपोर्ट",

      subtitle:
        "आपके मूल्यांकन के दौरान एकत्र की गई जानकारी का सारांश यहां है।",

      complete: "मूल्यांकन पूरा हुआ",

      patient: "मरीज की जानकारी",

      health: "स्वास्थ्य मूल्यांकन",

      priority: "प्राथमिकता",

      recommendation: "सलाह",

      moderate: "ध्यान देने की आवश्यकता",

      low: "कम प्राथमिकता",

      high: "उच्च प्राथमिकता",

      emergency: "आपातकाल",

      moderateRecommendation:
        "अपने लक्षणों के बारे में स्वास्थ्यकर्मी से बात करने पर विचार करें।",

      lowRecommendation:
        "अपने लक्षणों पर नज़र रखें और स्थिति बिगड़ने पर चिकित्सा सहायता लें।",

      highRecommendation: "जितनी जल्दी संभव हो चिकित्सकीय जांच करवाएं।",

      emergencyRecommendation:
        "यदि लक्षण गंभीर या लगातार बिगड़ रहे हैं तो तुरंत आपातकालीन चिकित्सा सहायता लें।",

      name: "नाम",

      age: "उम्र",

      gender: "लिंग",

      location: "स्थान",

      years: "वर्ष",

      nextSteps: "आगे क्या होगा?",

      nextStepsText:
        "आपका मूल्यांकन स्वास्थ्यकर्मी द्वारा देखा जा सकता है। यह रिपोर्ट पेशेवर चिकित्सकीय निर्णय का समर्थन करने के लिए है, उसे बदलने के लिए नहीं।",

      download: "रिपोर्ट डाउनलोड करें",

      home: "होम पर वापस जाएं",

      disclaimer:
        "यह रिपोर्ट प्रारंभिक स्क्रीनिंग का सारांश है और चिकित्सकीय निदान नहीं है।",

      notProvided: "उपलब्ध नहीं",

      save: "मूल्यांकन सेव करें",

      saving: "सेव हो रहा है...",

      saved: "PranaSetu में सेव हो गया",

      saveError: "मूल्यांकन सेव नहीं हो सका। कृपया पुनः प्रयास करें।",
    },

    od: {
      title: "ଆପଣଙ୍କ ମୂଲ୍ୟାଙ୍କନ ରିପୋର୍ଟ",

      subtitle:
        "ଆପଣଙ୍କ ମୂଲ୍ୟାଙ୍କନ ସମୟରେ ସଂଗ୍ରହ କରାଯାଇଥିବା ସୂଚନାର ସାରାଂଶ ଏଠାରେ ଅଛି।",

      complete: "ମୂଲ୍ୟାଙ୍କନ ସମ୍ପୂର୍ଣ୍ଣ",

      patient: "ରୋଗୀ ସୂଚନା",

      health: "ସ୍ୱାସ୍ଥ୍ୟ ମୂଲ୍ୟାଙ୍କନ",

      priority: "ପ୍ରାଥମିକତା",

      recommendation: "ପରାମର୍ଶ",

      moderate: "ଧ୍ୟାନ ଆବଶ୍ୟକ",

      low: "କମ୍ ପ୍ରାଥମିକତା",

      high: "ଉଚ୍ଚ ପ୍ରାଥମିକତା",

      emergency: "ଜରୁରୀକାଳୀନ",

      moderateRecommendation:
        "ଆପଣଙ୍କ ଲକ୍ଷଣ ବିଷୟରେ ଜଣେ ସ୍ୱାସ୍ଥ୍ୟକର୍ମୀଙ୍କ ସହ କଥା ହୁଅନ୍ତୁ।",

      lowRecommendation:
        "ଆପଣଙ୍କ ଲକ୍ଷଣ ଉପରେ ନଜର ରଖନ୍ତୁ ଏବଂ ଅବସ୍ଥା ଖରାପ ହେଲେ ଚିକିତ୍ସା ନିଅନ୍ତୁ।",

      highRecommendation: "ଯଥାଶୀଘ୍ର ଚିକିତ୍ସା ଯାଞ୍ଚ କରାନ୍ତୁ।",

      emergencyRecommendation:
        "ଯଦି ଲକ୍ଷଣ ଗୁରୁତର କିମ୍ବା ବଢ଼ୁଛି, ତୁରନ୍ତ ଜରୁରୀକାଳୀନ ଚିକିତ୍ସା ନିଅନ୍ତୁ।",

      name: "ନାମ",

      age: "ବୟସ",

      gender: "ଲିଙ୍ଗ",

      location: "ସ୍ଥାନ",

      years: "ବର୍ଷ",

      nextSteps: "ଆଗକୁ କଣ ହେବ?",

      nextStepsText:
        "ଆପଣଙ୍କ ମୂଲ୍ୟାଙ୍କନ ଜଣେ ସ୍ୱାସ୍ଥ୍ୟକର୍ମୀ ଦ୍ୱାରା ସମୀକ୍ଷା କରାଯାଇପାରେ। ଏହି ରିପୋର୍ଟ ବୃତ୍ତିଗତ ଚିକିତ୍ସା ନିଷ୍ପତ୍ତିକୁ ସମର୍ଥନ କରିବା ପାଇଁ ଅଟେ।",

      download: "ରିପୋର୍ଟ ଡାଉନଲୋଡ୍ କରନ୍ତୁ",

      home: "ହୋମକୁ ଫେରନ୍ତୁ",

      disclaimer:
        "ଏହି ରିପୋର୍ଟ ପ୍ରାରମ୍ଭିକ ସ୍କ୍ରିନିଂର ସାରାଂଶ ଏବଂ ଡାକ୍ତରୀ ନିରାକରଣ ନୁହେଁ।",

      notProvided: "ଦିଆଯାଇନାହିଁ",

      save: "ମୂଲ୍ୟାଙ୍କନ ସେଭ୍ କରନ୍ତୁ",

      saving: "ସେଭ୍ ହେଉଛି...",

      saved: "PranaSetu ରେ ସେଭ୍ ହୋଇଛି",

      saveError: "ମୂଲ୍ୟାଙ୍କନ ସେଭ୍ ହୋଇପାରିଲା ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
    },

    te: {
      title: "మీ అంచనా నివేదిక",

      subtitle: "మీ అంచనా సమయంలో సేకరించిన సమాచారం యొక్క సారాంశం ఇక్కడ ఉంది.",

      complete: "అంచనా పూర్తయింది",

      patient: "రోగి సమాచారం",

      health: "ఆరోగ్య అంచనా",

      priority: "ప్రాధాన్యత",

      recommendation: "సిఫార్సు",

      moderate: "శ్రద్ధ అవసరం",

      low: "తక్కువ ప్రాధాన్యత",

      high: "అధిక ప్రాధాన్యత",

      emergency: "అత్యవసర పరిస్థితి",

      moderateRecommendation:
        "మీ లక్షణాల గురించి ఆరోగ్య నిపుణుడితో మాట్లాడాలని సూచిస్తున్నాము.",

      lowRecommendation:
        "మీ లక్షణాలను గమనిస్తూ ఉండండి మరియు అవి తీవ్రతరమైతే వైద్య సహాయం పొందండి.",

      highRecommendation: "వీలైనంత త్వరగా వైద్య పరీక్ష చేయించుకోండి.",

      emergencyRecommendation:
        "లక్షణాలు తీవ్రంగా లేదా మరింత తీవ్రమవుతున్నట్లయితే వెంటనే అత్యవసర వైద్య సహాయం పొందండి.",

      name: "పేరు",

      age: "వయస్సు",

      gender: "లింగం",

      location: "స్థానం",

      years: "సంవత్సరాలు",

      nextSteps: "తర్వాత ఏమి జరుగుతుంది?",

      nextStepsText:
        "మీ అంచనాను ఆరోగ్య నిపుణుడు సమీక్షించవచ్చు. ఈ నివేదిక వైద్య నిర్ణయానికి మద్దతు ఇవ్వడానికి మాత్రమే.",

      download: "నివేదికను డౌన్‌లోడ్ చేయండి",

      home: "హోమ్‌కు తిరిగి వెళ్లండి",

      disclaimer:
        "ఈ నివేదిక ప్రారంభ స్క్రీనింగ్ సారాంశం మాత్రమే, వైద్య నిర్ధారణ కాదు.",

      notProvided: "అందించలేదు",

      save: "అంచనాను సేవ్ చేయండి",

      saving: "సేవ్ చేస్తోంది...",

      saved: "PranaSetu లో సేవ్ చేయబడింది",

      saveError: "అంచనాను సేవ్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.",
    },

    bn: {
      title: "আপনার মূল্যায়ন রিপোর্ট",

      subtitle:
        "আপনার মূল্যায়নের সময় সংগৃহীত তথ্যের একটি সারাংশ এখানে রয়েছে।",

      complete: "মূল্যায়ন সম্পন্ন",

      patient: "রোগীর তথ্য",

      health: "স্বাস্থ্য মূল্যায়ন",

      priority: "অগ্রাধিকার",

      recommendation: "সুপারিশ",

      moderate: "মনোযোগ প্রয়োজন",

      low: "কম অগ্রাধিকার",

      high: "উচ্চ অগ্রাধিকার",

      emergency: "জরুরি অবস্থা",

      moderateRecommendation:
        "আপনার উপসর্গ সম্পর্কে একজন স্বাস্থ্যকর্মীর সঙ্গে কথা বলার পরামর্শ দেওয়া হচ্ছে।",

      lowRecommendation:
        "আপনার উপসর্গগুলি পর্যবেক্ষণ করুন এবং অবস্থা খারাপ হলে চিকিৎসা নিন।",

      highRecommendation: "যত দ্রুত সম্ভব চিকিৎসা মূল্যায়ন করান।",

      emergencyRecommendation:
        "উপসর্গ গুরুতর বা আরও খারাপ হলে অবিলম্বে জরুরি চিকিৎসা সহায়তা নিন।",

      name: "নাম",

      age: "বয়স",

      gender: "লিঙ্গ",

      location: "অবস্থান",

      years: "বছর",

      nextSteps: "এরপর কী হবে?",

      nextStepsText:
        "আপনার মূল্যায়ন একজন স্বাস্থ্যকর্মী পর্যালোচনা করতে পারেন। এই রিপোর্ট পেশাদার চিকিৎসা সিদ্ধান্তকে সমর্থন করার জন্য।",

      download: "রিপোর্ট ডাউনলোড করুন",

      home: "হোমে ফিরে যান",

      disclaimer:
        "এই রিপোর্টটি প্রাথমিক স্ক্রিনিংয়ের সারাংশ এবং চিকিৎসা নির্ণয় নয়।",

      notProvided: "দেওয়া হয়নি",

      save: "মূল্যায়ন সংরক্ষণ করুন",

      saving: "সংরক্ষণ করা হচ্ছে...",

      saved: "PranaSetu-তে সংরক্ষিত হয়েছে",

      saveError: "মূল্যায়ন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
    },

    ta: {
      title: "உங்கள் மதிப்பீட்டு அறிக்கை",

      subtitle:
        "உங்கள் மதிப்பீட்டின் போது சேகரிக்கப்பட்ட தகவல்களின் சுருக்கம் இங்கே உள்ளது.",

      complete: "மதிப்பீடு முடிந்தது",

      patient: "நோயாளி தகவல்",

      health: "சுகாதார மதிப்பீடு",

      priority: "முன்னுரிமை",

      recommendation: "பரிந்துரை",

      moderate: "கவனம் தேவை",

      low: "குறைந்த முன்னுரிமை",

      high: "அதிக முன்னுரிமை",

      emergency: "அவசரநிலை",

      moderateRecommendation:
        "உங்கள் அறிகுறிகளைப் பற்றி சுகாதார நிபுணரிடம் பேச பரிந்துரைக்கிறோம்.",

      lowRecommendation:
        "உங்கள் அறிகுறிகளைக் கண்காணித்து, அவை மோசமடைந்தால் மருத்துவ உதவியைப் பெறவும்.",

      highRecommendation: "முடிந்தவரை விரைவாக மருத்துவ மதிப்பீடு செய்யுங்கள்.",

      emergencyRecommendation:
        "அறிகுறிகள் தீவிரமாகவோ மோசமடைந்தோ இருந்தால் உடனடியாக அவசர மருத்துவ உதவியைப் பெறுங்கள்.",

      name: "பெயர்",

      age: "வயது",

      gender: "பாலினம்",

      location: "இருப்பிடம்",

      years: "வயது",

      nextSteps: "அடுத்து என்ன நடக்கும்?",

      nextStepsText:
        "உங்கள் மதிப்பீட்டை ஒரு சுகாதார நிபுணர் மதிப்பாய்வு செய்யலாம். இந்த அறிக்கை மருத்துவ முடிவை ஆதரிக்க மட்டுமே பயன்படும்.",

      download: "அறிக்கையைப் பதிவிறக்கவும்",

      home: "முகப்புக்குத் திரும்பவும்",

      disclaimer:
        "இந்த அறிக்கை ஆரம்ப ஸ்கிரீனிங் சுருக்கம் மட்டுமே, மருத்துவ நோயறிதல் அல்ல.",

      notProvided: "வழங்கப்படவில்லை",

      save: "மதிப்பீட்டைச் சேமிக்கவும்",

      saving: "சேமிக்கப்படுகிறது...",

      saved: "PranaSetu-வில் சேமிக்கப்பட்டது",

      saveError: "மதிப்பீட்டைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    },
  };

  const currentText = text[language];

  // ======================================================
  // RECOMMENDATION
  // ======================================================

  const recommendation =
    triage === "low"
      ? currentText.lowRecommendation
      : triage === "high"
        ? currentText.highRecommendation
        : triage === "emergency"
          ? currentText.emergencyRecommendation
          : currentText.moderateRecommendation;

  // ======================================================
  // PRIORITY
  // ======================================================

  const priority =
    triage === "low"
      ? currentText.low
      : triage === "high"
        ? currentText.high
        : triage === "emergency"
          ? currentText.emergency
          : currentText.moderate;

  // ======================================================
  // GENDER
  // ======================================================

  const genderText =
    gender === "male"
      ? language === "hi"
        ? "पुरुष"
        : language === "od"
          ? "ପୁରୁଷ"
          : language === "te"
            ? "పురుషుడు"
            : language === "bn"
              ? "পুরুষ"
              : language === "ta"
                ? "ஆண்"
                : "Male"
      : gender === "female"
        ? language === "hi"
          ? "महिला"
          : language === "od"
            ? "ମହିଳା"
            : language === "te"
              ? "స్త్రీ"
              : language === "bn"
                ? "মহিলা"
                : language === "ta"
                  ? "பெண்"
                  : "Female"
        : gender === "other"
          ? language === "hi"
            ? "अन्य"
            : language === "od"
              ? "ଅନ୍ୟ"
              : language === "te"
                ? "ఇతర"
                : language === "bn"
                  ? "অন্যান্য"
                  : language === "ta"
                    ? "மற்றவை"
                    : "Other"
          : currentText.notProvided;

  // ======================================================
  // SAVE ASSESSMENT
  // ======================================================

  async function saveAssessment() {
    if (isSaving || saved) return;

    setIsSaving(true);
    setSaveError("");

    try {
      const symptomsData = sessionStorage.getItem("pranaSetuSymptoms");

      const vitalsData = sessionStorage.getItem("pranaSetuVitals");

      const assessmentData = {
        language,

        patient: {
          name,
          age,
          gender,
          location,
        },

        symptoms: symptomsData ? JSON.parse(symptomsData) : symptoms,

        vitals: vitalsData ? JSON.parse(vitalsData) : vitals,

        triageLevel: triage,

        triageReason,

        triageRecommendation: recommendationText,

        possibleConditions,

        triageSource: (() => {
          try {
            return (
              JSON.parse(sessionStorage.getItem("pranaSetuTriage") || "{}")
                .source || "safety-rules"
            );
          } catch {
            return "safety-rules";
          }
        })(),
      };

      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(assessmentData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save assessment");
      }

      sessionStorage.setItem("pranaSetuAssessmentId", result.assessmentId);

      setSaved(true);
    } catch (error) {
      console.error("Assessment save error:", error);

      setSaveError(currentText.saveError);
    } finally {
      setIsSaving(false);
    }
  }

  // ======================================================
  // PRINT
  // ======================================================

  function downloadReport() {
    window.print();
  }

  // ======================================================
  // HOME
  // ======================================================

  function goHome() {
    window.location.href = "/";
  }

  // ======================================================
  // UI
  // ======================================================

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* HEADER */}

      <header className="border-b border-slate-200 dark:border-white/10 print:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <button
            type="button"
            onClick={() =>
              (window.location.href = "/assessment/patient/triage")
            }
            className="flex items-center gap-2 text-sm text-slate-600 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              P
            </div>

            <span className="font-semibold">Prana-setu</span>
          </div>
        </div>
      </header>

      {/* CONTENT */}

      <section className="mx-auto max-w-4xl px-6 py-12">
        {/* COMPLETION */}

        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 size={34} />
          </div>

          <p className="mt-5 text-sm font-medium text-emerald-400">
            {currentText.complete}
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-5xl">
            {currentText.title}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-600 dark:text-slate-400">
            {currentText.subtitle}
          </p>
        </div>

        {/* PATIENT INFORMATION */}

        <div className="mt-10 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <UserRound size={21} />
            </div>

            <h2 className="font-semibold">{currentText.patient}</h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <InfoItem
              label={currentText.name}
              value={name || currentText.notProvided}
            />

            <InfoItem
              label={currentText.age}
              value={
                age ? `${age} ${currentText.years}` : currentText.notProvided
              }
            />

            <InfoItem label={currentText.gender} value={genderText} />

            <InfoItem
              label={currentText.location}
              value={location || currentText.notProvided}
            />
          </div>
        </div>

        {/* HEALTH ASSESSMENT */}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <HeartPulse size={21} />
            </div>

            <h2 className="font-semibold">{currentText.health}</h2>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-500/5 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              {currentText.priority}
            </p>

            <p className="mt-2 text-xl font-bold text-amber-300">{priority}</p>
          </div>

          {triageReason && (
            <div className="mt-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Triage rationale
              </p>

              <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                {triageReason}
              </p>
            </div>
          )}

          <div className="mt-5">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              {currentText.recommendation}
            </p>

            <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
              {recommendationText || recommendation}
            </p>
          </div>
        </div>

        {/* SYMPTOMS */}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500 dark:text-red-400">
              <Stethoscope size={21} />
            </div>

            <h2 className="font-semibold">Reported symptoms</h2>
          </div>

          {symptoms.selectedSymptoms?.length ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {symptoms.selectedSymptoms.map((symptom) => (
                <span
                  key={symptom}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                >
                  {symptom}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">
              No selected symptoms recorded.
            </p>
          )}

          {symptoms.description && (
            <div className="mt-5 border-t border-slate-200 pt-5 dark:border-white/10">
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Patient description
              </p>

              <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                {symptoms.description}
              </p>
            </div>
          )}
        </div>

        {/* VITALS */}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
              <HeartPulse size={21} />
            </div>

            <h2 className="font-semibold">Vital signs</h2>
          </div>

          {vitals.skipped ? (
            <p className="mt-5 text-sm text-slate-500">
              Vitals were not provided.
            </p>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <InfoItem
                label="Heart rate"
                value={vitals.heartRate ? `${vitals.heartRate} BPM` : "N/A"}
              />

              <InfoItem
                label="SpO₂"
                value={vitals.spo2 ? `${vitals.spo2}%` : "N/A"}
              />

              <InfoItem
                label="Temperature"
                value={vitals.temperature ? `${vitals.temperature}°F` : "N/A"}
              />

              <InfoItem
                label="Blood pressure"
                value={
                  vitals.systolicBP && vitals.diastolicBP
                    ? `${vitals.systolicBP}/${vitals.diastolicBP} mmHg`
                    : "N/A"
                }
              />
            </div>
          )}
        </div>

        {/* AI POSSIBLE CONDITIONS */}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500 dark:text-purple-400">
              <Stethoscope size={21} />
            </div>

            <div>
              <h2 className="font-semibold">Possible health concerns</h2>

              <p className="mt-1 text-xs text-slate-500">
                AI-assisted screening possibilities based on the reported
                information
              </p>
            </div>
          </div>

          {possibleConditions.length > 0 ? (
            <div className="mt-6 space-y-4">
              {possibleConditions.map((condition, index) => (
                <div
                  key={`${condition.name}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="font-semibold">{condition.name}</h3>

                    <span className="w-fit rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-600 dark:text-purple-300">
                      {condition.confidence} confidence
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {condition.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">
              The available information was not sufficient to identify a
              specific possible concern.
            </p>
          )}

          <div className="mt-5 rounded-2xl border border-yellow-400/20 bg-yellow-500/5 p-4 text-xs leading-5 text-slate-600 dark:text-slate-500">
            These are screening possibilities, not confirmed diagnoses. A
            healthcare professional should make clinical decisions.
          </div>
        </div>

        {/* DOCTOR REVIEW */}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold">Doctor review</h2>

              <p className="mt-1 text-xs text-slate-500">
                {assessmentStatus === "reviewed"
                  ? `Reviewed${
                      doctorReviewDate
                        ? ` on ${new Date(doctorReviewDate).toLocaleString(
                            "en-IN",
                          )}`
                        : ""
                    }`
                  : "Pending healthcare professional review"}
              </p>
            </div>
          </div>

          {doctorNotes ? (
            <div className="mt-5 rounded-2xl border border-blue-400/20 bg-blue-500/5 p-5">
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                {doctorNotes}
              </p>
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">
              No doctor notes have been added yet.
            </p>
          )}
        </div>

        {/* NEXT STEPS */}

        <div className="mt-6 rounded-3xl border border-emerald-400/20 bg-emerald-500/5 p-6 sm:p-8">
          <h2 className="font-semibold">{currentText.nextSteps}</h2>

          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {currentText.nextStepsText}
          </p>
        </div>

        {/* ACTIONS */}

        <div className="mt-8 grid gap-3 sm:grid-cols-3 print:hidden">
          {/* SAVE */}

          <button
            type="button"
            onClick={saveAssessment}
            disabled={isSaving || saved}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 size={19} className="animate-spin" />

                {currentText.saving}
              </>
            ) : saved ? (
              <>
                <CheckCircle2 size={19} />

                {currentText.saved}
              </>
            ) : (
              <>
                <Save size={19} />

                {currentText.save}
              </>
            )}
          </button>

          {/* DOWNLOAD */}

          <button
            type="button"
            onClick={downloadReport}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-semibold text-slate-900 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            <Download size={19} />

            {currentText.download}
          </button>

          {/* HOME */}

          <button
            type="button"
            onClick={goHome}
            className="flex items-center justify-center gap-2 rounded-2xl bg-slate-200 px-5 py-4 font-semibold text-slate-900 transition hover:bg-slate-300 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
          >
            {currentText.home}
          </button>
        </div>

        {/* SAVE ERROR */}

        {saveError && (
          <p className="mt-4 text-center text-sm text-red-400">{saveError}</p>
        )}

        {/* SAVE SUCCESS */}

        {saved && (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 px-5 py-4 text-sm text-emerald-300">
            <CheckCircle2 size={18} />

            {currentText.saved}
          </div>
        )}

        {/* DISCLAIMER */}

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-xs leading-5 text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400">
          <FileText size={17} className="mt-0.5 shrink-0" />

          <p>{currentText.disclaimer}</p>
        </div>
      </section>
    </main>
  );
}

// ======================================================
// INFO ITEM
// ======================================================

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-white/10 dark:bg-slate-950">
      <p className="text-xs text-slate-600 dark:text-slate-500">{label}</p>

      <p className="mt-1 break-words font-medium text-slate-900 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}
