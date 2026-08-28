import { NextRequest, NextResponse } from "next/server";

type TriageLevel = "low" | "moderate" | "high" | "emergency";

type Confidence = "low" | "moderate" | "high";

type PatientData = {
  name?: string;
  age?: string;
  gender?: string;
  location?: string;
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
  systolic?: string;
  diastolic?: string;
  systolicBP?: string;
  diastolicBP?: string;
};

type PossibleCondition = {
  name: string;
  confidence: Confidence;
  reason: string;
};

type TriageResponse = {
  triageLevel: TriageLevel;
  reason: string;
  recommendation: string;
  factors: string[];
  possibleConditions: PossibleCondition[];
  source: "safety-rules" | "ai" | "safety-rules+ai";
};

// ======================================================
// HELPERS
// ======================================================

function number(value?: string) {
  if (!value) return null;

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function containsAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword));
}

// ======================================================
// POSSIBLE CONDITION ENGINE
// ======================================================

function detectPossibleConditions(
  symptoms: SymptomsData,
  vitals: VitalsData,
): PossibleCondition[] {
  const symptomList = symptoms.selectedSymptoms || [];

  const description = symptoms.description || "";

  const text = [...symptomList, description].join(" ").toLowerCase();

  const conditions: PossibleCondition[] = [];

  const heartRate = number(vitals.heartRate);

  const spo2 = number(vitals.spo2);

  const temperature = number(vitals.temperature);

  // ----------------------------------------------------
  // RESPIRATORY INFECTION
  // ----------------------------------------------------

  const respiratorySymptoms = containsAny(text, [
    "cough",
    "cold",
    "fever",
    "sore throat",
    "runny nose",
    "breathing difficulty",
    "shortness of breath",
  ]);

  if (respiratorySymptoms) {
    const count = [
      containsAny(text, ["cough"]),
      containsAny(text, ["fever"]),
      containsAny(text, ["sore throat"]),
      containsAny(text, ["runny nose"]),
      containsAny(text, ["breathing difficulty", "shortness of breath"]),
    ].filter(Boolean).length;

    conditions.push({
      name: "Respiratory infection",
      confidence: count >= 3 ? "moderate" : "low",
      reason:
        "Respiratory symptoms such as cough, fever, sore throat, or breathing difficulty were reported.",
    });
  }

  // ----------------------------------------------------
  // FLU-LIKE ILLNESS
  // ----------------------------------------------------

  const fluSymptoms = [
    containsAny(text, ["fever"]),
    containsAny(text, ["cough"]),
    containsAny(text, ["body pain", "body ache", "muscle pain"]),
    containsAny(text, ["headache"]),
    containsAny(text, ["fatigue", "weakness", "tired"]),
  ].filter(Boolean).length;

  if (fluSymptoms >= 2) {
    conditions.push({
      name: "Influenza-like illness",
      confidence: fluSymptoms >= 4 ? "moderate" : "low",
      reason:
        "The reported combination of fever, respiratory symptoms, body aches, headache, or fatigue can occur with influenza-like illnesses.",
    });
  }

  // ----------------------------------------------------
  // GASTROINTESTINAL ILLNESS
  // ----------------------------------------------------

  const stomachSymptoms = [
    containsAny(text, ["nausea", "vomiting"]),
    containsAny(text, ["diarrhea", "loose motion"]),
    containsAny(text, ["stomach pain", "abdominal pain"]),
    containsAny(text, ["loss of appetite"]),
  ].filter(Boolean).length;

  if (stomachSymptoms >= 2) {
    conditions.push({
      name: "Gastrointestinal illness",
      confidence: stomachSymptoms >= 3 ? "moderate" : "low",
      reason: "Multiple gastrointestinal symptoms were reported.",
    });
  }

  // ----------------------------------------------------
  // MIGRAINE / HEADACHE-RELATED CONDITION
  // ----------------------------------------------------

  const headacheSymptoms = [
    containsAny(text, ["headache", "severe headache"]),
    containsAny(text, ["light sensitivity", "sensitivity to light"]),
    containsAny(text, ["nausea", "vomiting"]),
    containsAny(text, ["throbbing", "pulsing"]),
  ].filter(Boolean).length;

  if (headacheSymptoms >= 2) {
    conditions.push({
      name: "Migraine or headache-related condition",
      confidence: headacheSymptoms >= 3 ? "moderate" : "low",
      reason:
        "The reported headache pattern includes symptoms that can occur with migraine or other headache conditions.",
    });
  }

  // ----------------------------------------------------
  // POSSIBLE DEHYDRATION
  // ----------------------------------------------------

  const dehydrationSymptoms = containsAny(text, [
    "dizzy",
    "dizziness",
    "dry mouth",
    "thirst",
    "weakness",
    "vomiting",
    "diarrhea",
  ]);

  if (dehydrationSymptoms) {
    conditions.push({
      name: "Possible dehydration",
      confidence: containsAny(text, ["vomiting", "diarrhea"])
        ? "moderate"
        : "low",
      reason:
        "Symptoms such as dizziness, thirst, weakness, vomiting, or diarrhea may occur with dehydration.",
    });
  }

  // ----------------------------------------------------
  // POSSIBLE CARDIOVASCULAR CONCERN
  // ----------------------------------------------------

  const cardiacSymptoms = containsAny(text, [
    "chest pain",
    "chest pressure",
    "palpitations",
    "heart racing",
    "shortness of breath",
  ]);

  if (
    cardiacSymptoms ||
    (heartRate !== null && (heartRate > 120 || heartRate < 50))
  ) {
    conditions.push({
      name: "Possible cardiovascular concern",
      confidence: containsAny(text, ["chest pain", "chest pressure"])
        ? "moderate"
        : "low",
      reason:
        "Chest symptoms, palpitations, breathing difficulty, or an unusual heart rate were reported.",
    });
  }

  // ----------------------------------------------------
  // POSSIBLE LOW OXYGEN / RESPIRATORY CONCERN
  // ----------------------------------------------------

  if (spo2 !== null && spo2 < 94) {
    conditions.push({
      name: "Possible respiratory or oxygenation concern",
      confidence: spo2 < 90 ? "high" : "moderate",
      reason: `The recorded oxygen saturation was ${spo2}%.`,
    });
  }

  // ----------------------------------------------------
  // FEVER-RELATED CONDITION
  // ----------------------------------------------------

  if (temperature !== null && temperature >= 100.4) {
    conditions.push({
      name: "Febrile illness",
      confidence: temperature >= 103 ? "moderate" : "low",
      reason: `The recorded temperature was ${temperature}°F.`,
    });
  }

  /*
   * Remove duplicate condition names.
   */

  const unique = conditions.filter(
    (condition, index, array) =>
      array.findIndex((item) => item.name === condition.name) === index,
  );

  /*
   * Keep the report concise.
   */

  return unique.slice(0, 5);
}

// ======================================================
// SAFETY TRIAGE ENGINE
// ======================================================

function calculateSafetyTriage(
  symptoms: SymptomsData,
  vitals: VitalsData,
): TriageResponse {
  const symptomList = symptoms.selectedSymptoms || [];

  const description = symptoms.description || "";

  const symptomText = [...symptomList, description].join(" ").toLowerCase();

  const factors: string[] = [];

  let level: TriageLevel = "low";

  const heartRate = number(vitals.heartRate);

  const spo2 = number(vitals.spo2);

  const temperature = number(vitals.temperature);

  const systolic = number(vitals.systolic || vitals.systolicBP);

  const diastolic = number(vitals.diastolic || vitals.diastolicBP);

  // ----------------------------------------------------
  // EMERGENCY SYMPTOMS
  // ----------------------------------------------------

  const emergencySymptoms = [
    "chest pain",
    "severe chest pain",
    "difficulty breathing",
    "breathing difficulty",
    "shortness of breath",
    "cannot breathe",
    "unconscious",
    "unresponsive",
    "fainted",
    "fainting",
    "seizure",
    "severe bleeding",
    "heavy bleeding",
    "stroke",
    "paralysis",
    "blue lips",
    "severe allergic reaction",
  ];

  if (containsAny(symptomText, emergencySymptoms)) {
    level = "emergency";

    factors.push("Potential emergency symptom detected.");
  }

  // ----------------------------------------------------
  // SPO2
  // ----------------------------------------------------

  if (spo2 !== null) {
    if (spo2 < 90) {
      level = "emergency";

      factors.push("Blood oxygen saturation is below 90%.");
    } else if (spo2 < 94 && level !== "emergency") {
      level = "high";

      factors.push("Blood oxygen saturation is below 94%.");
    }
  }

  // ----------------------------------------------------
  // HEART RATE
  // ----------------------------------------------------

  if (heartRate !== null) {
    if (heartRate < 40 || heartRate > 150) {
      if (level !== "emergency") {
        level = "high";
      }

      factors.push("Heart rate is outside a typical adult resting range.");
    } else if (heartRate < 50 || heartRate > 120) {
      if (level === "low") {
        level = "moderate";
      }

      factors.push("Heart rate is elevated or low.");
    }
  }

  // ----------------------------------------------------
  // BLOOD PRESSURE
  // ----------------------------------------------------

  if (systolic !== null && diastolic !== null) {
    if (systolic >= 180 || diastolic >= 120) {
      if (level !== "emergency") {
        level = "high";
      }

      factors.push("Blood pressure is severely elevated.");
    } else if (systolic >= 140 || diastolic >= 90) {
      if (level === "low") {
        level = "moderate";
      }

      factors.push("Blood pressure is elevated.");
    } else if (systolic < 90 || diastolic < 60) {
      if (level === "low") {
        level = "moderate";
      }

      factors.push("Blood pressure is below the usual range.");
    }
  }

  // ----------------------------------------------------
  // TEMPERATURE
  // ----------------------------------------------------

  if (temperature !== null) {
    if (temperature >= 103) {
      if (level === "low" || level === "moderate") {
        level = "high";
      }

      factors.push("Temperature is significantly elevated.");
    } else if (temperature >= 100.4) {
      if (level === "low") {
        level = "moderate";
      }

      factors.push("Temperature indicates a fever.");
    }
  }

  // ----------------------------------------------------
  // OTHER HIGH-RISK SYMPTOMS
  // ----------------------------------------------------

  const highRiskSymptoms = [
    "confusion",
    "severe headache",
    "persistent vomiting",
    "vomiting blood",
    "blood in stool",
    "severe abdominal pain",
    "severe weakness",
    "dehydration",
  ];

  if (containsAny(symptomText, highRiskSymptoms)) {
    if (level === "low") {
      level = "moderate";
    }

    factors.push("Additional high-risk symptom reported.");
  }

  // ----------------------------------------------------
  // COMBINATION RULES
  // ----------------------------------------------------

  if (
    spo2 !== null &&
    spo2 < 94 &&
    containsAny(symptomText, [
      "chest pain",
      "difficulty breathing",
      "shortness of breath",
    ])
  ) {
    level = "emergency";

    factors.push(
      "Breathing-related symptoms combined with low oxygen saturation.",
    );
  }

  if (
    heartRate !== null &&
    heartRate > 120 &&
    containsAny(symptomText, [
      "chest pain",
      "difficulty breathing",
      "shortness of breath",
    ])
  ) {
    level = "emergency";

    factors.push(
      "Cardiorespiratory symptoms combined with markedly elevated heart rate.",
    );
  }

  // ----------------------------------------------------
  // RECOMMENDATION
  // ----------------------------------------------------

  let recommendation =
    "Continue monitoring your symptoms and seek care if they worsen.";

  if (level === "moderate") {
    recommendation =
      "Consider speaking with a healthcare professional about your symptoms.";
  }

  if (level === "high") {
    recommendation =
      "Please seek medical evaluation as soon as reasonably possible.";
  }

  if (level === "emergency") {
    recommendation =
      "Seek emergency medical care immediately if severe or worsening symptoms are present.";
  }

  let reason =
    "The available information does not show an immediate high-risk pattern.";

  if (factors.length > 0) {
    reason = factors.join(" ");
  }

  return {
    triageLevel: level,

    reason,

    recommendation,

    factors,

    possibleConditions: detectPossibleConditions(symptoms, vitals),

    source: "safety-rules",
  };
}

// ======================================================
// OPTIONAL AI ANALYSIS
// ======================================================

async function runAIAnalysis(
  patient: PatientData,
  symptoms: SymptomsData,
  vitals: VitalsData,
  safetyResult: TriageResponse,
) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return null;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",

        Authorization: `Bearer ${apiKey}`,
      },

      body: JSON.stringify({
        model: process.env.OPENAI_TRIAGE_MODEL || "gpt-4o-mini",

        temperature: 0,

        response_format: {
          type: "json_object",
        },

        messages: [
          {
            role: "system",

            content: `
You are an AI-assisted clinical triage support system.

You are NOT diagnosing the patient.

Analyze symptoms and available vital signs.

Return possible health conditions only as POSSIBILITIES.

Never claim that a condition is confirmed.

Allowed triage levels:
low
moderate
high
emergency

Return JSON:

{
  "triageLevel": "low | moderate | high | emergency",
  "reason": "brief explanation",
  "recommendation": "brief recommendation",
  "possibleConditions": [
    {
      "name": "possible condition",
      "confidence": "low | moderate | high",
      "reason": "why the symptoms could be consistent with it"
    }
  ]
}

Rules:

1. Do not invent symptoms.
2. Do not invent vital signs.
3. Do not provide a definitive diagnosis.
4. Safety-rule emergency results cannot be downgraded.
5. Keep possible conditions limited to the most relevant possibilities.
6. If the symptoms are insufficient, return an empty possibleConditions array.
                `.trim(),
          },

          {
            role: "user",

            content: JSON.stringify({
              patient,
              symptoms,
              vitals,
              safetyResult,
            }),
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error("AI request failed:", response.status);

      return null;
    }

    const data = await response.json();

    const content = data?.choices?.[0]?.message?.content;

    if (typeof content !== "string") {
      return null;
    }

    const parsed = JSON.parse(content);

    const allowedLevels = ["low", "moderate", "high", "emergency"];

    if (!allowedLevels.includes(parsed.triageLevel)) {
      return null;
    }

    const priority: Record<TriageLevel, number> = {
      low: 0,
      moderate: 1,
      high: 2,
      emergency: 3,
    };

    const aiLevel = parsed.triageLevel as TriageLevel;

    const finalLevel =
      priority[aiLevel] < priority[safetyResult.triageLevel]
        ? safetyResult.triageLevel
        : aiLevel;

    const aiConditions = Array.isArray(parsed.possibleConditions)
      ? parsed.possibleConditions
          .filter(
            (item: any) =>
              typeof item?.name === "string" &&
              typeof item?.reason === "string" &&
              ["low", "moderate", "high"].includes(item?.confidence),
          )
          .slice(0, 5)
          .map((item: any) => ({
            name: item.name,
            confidence: item.confidence,
            reason: item.reason,
          }))
      : [];

    return {
      triageLevel: finalLevel,

      reason:
        typeof parsed.reason === "string" ? parsed.reason : safetyResult.reason,

      recommendation:
        typeof parsed.recommendation === "string"
          ? parsed.recommendation
          : safetyResult.recommendation,

      possibleConditions: aiConditions,

      source: "safety-rules+ai" as const,
    };
  } catch (error) {
    console.error("AI analysis failed:", error);

    return null;
  }
}

// ======================================================
// POST
// ======================================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const patient = body.patient || {};

    const symptoms = body.symptoms || {};

    const vitals = body.vitals || {};

    /*
     * Always run safety rules first.
     */

    const safetyResult = calculateSafetyTriage(symptoms, vitals);

    /*
     * Try AI if configured.
     */

    const aiResult = await runAIAnalysis(
      patient,
      symptoms,
      vitals,
      safetyResult,
    );

    const result: TriageResponse = aiResult
      ? {
          triageLevel: aiResult.triageLevel,

          reason: aiResult.reason,

          recommendation: aiResult.recommendation,

          factors: safetyResult.factors,

          possibleConditions:
            aiResult.possibleConditions.length > 0
              ? aiResult.possibleConditions
              : safetyResult.possibleConditions,

          source: "safety-rules+ai",
        }
      : safetyResult;

    return NextResponse.json({
      success: true,

      triage: result,

      disclaimer:
        "Possible conditions are screening possibilities, not confirmed diagnoses. A healthcare professional should make clinical decisions.",
    });
  } catch (error) {
    console.error("Triage API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to calculate triage.",
      },
      {
        status: 500,
      },
    );
  }
}
