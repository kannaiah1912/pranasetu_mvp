import { NextRequest, NextResponse } from "next/server";

import clientPromise from "@/lib/mongodb";
import { verifySessionToken } from "@/lib/auth";

async function getSession(request: NextRequest) {
  const token = request.cookies.get("pranasetu_session")?.value;

  if (!token) {
    return null;
  }

  return await verifySessionToken(token);
}

// ======================================================
// SAVE ASSESSMENT
// ======================================================

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in.",
        },
        {
          status: 401,
        },
      );
    }

    if (session.role !== "patient") {
      return NextResponse.json(
        {
          success: false,
          message: "Only patients can submit assessments.",
        },
        {
          status: 403,
        },
      );
    }

    const body = await request.json();

    const allowedTriageLevels = ["low", "moderate", "high", "emergency"];

    const triageLevel = allowedTriageLevels.includes(body.triageLevel)
      ? body.triageLevel
      : "moderate";

    const client = await clientPromise;

    const db = client.db("pranasetu");

    // ==================================================
    // POSSIBLE CONDITIONS
    // ==================================================

    const possibleConditions = Array.isArray(body.possibleConditions)
      ? body.possibleConditions
          .filter(
            (condition: any) =>
              condition &&
              typeof condition.name === "string" &&
              typeof condition.reason === "string" &&
              ["low", "moderate", "high"].includes(condition.confidence),
          )
          .map((condition: any) => ({
            name: condition.name,
            confidence: condition.confidence,
            reason: condition.reason,
          }))
          .slice(0, 5)
      : [];

    // ==================================================
    // ASSESSMENT OBJECT
    // ==================================================

    const assessment = {
      patientId: session.id,

      patient: body.patient || {},

      symptoms: body.symptoms || {},

      vitals: body.vitals || {},

      // ----------------------------------------------
      // TRIAGE
      // ----------------------------------------------

      triageLevel,

      triageReason: body.triageReason || "",

      triageRecommendation: body.triageRecommendation || "",

      triageFactors: Array.isArray(body.triageFactors)
        ? body.triageFactors
        : [],

      triageSource: body.triageSource || "safety-rules",

      // ----------------------------------------------
      // AI POSSIBLE CONDITIONS
      // ----------------------------------------------

      possibleConditions,

      // ----------------------------------------------
      // OTHER
      // ----------------------------------------------

      language: body.language || "en",

      status: "new",

      createdAt: new Date(),
    };

    // ==================================================
    // SAVE TO MONGODB
    // ==================================================

    const result = await db.collection("assessments").insertOne(assessment);

    return NextResponse.json(
      {
        success: true,

        message: "Assessment saved successfully.",

        assessmentId: result.insertedId.toString(),

        triageLevel,

        possibleConditions,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Assessment save error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save assessment.",
      },
      {
        status: 500,
      },
    );
  }
}

// ======================================================
// GET ASSESSMENTS
// ======================================================

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in.",
        },
        {
          status: 401,
        },
      );
    }

    const client = await clientPromise;

    const db = client.db("pranasetu");

    let assessments;

    // ==================================================
    // PATIENT
    // ==================================================

    if (session.role === "patient") {
      assessments = await db
        .collection("assessments")
        .find({
          patientId: session.id,
        })
        .sort({
          createdAt: -1,
        })
        .toArray();
    }

    // ==================================================
    // DOCTOR
    // ==================================================
    else if (session.role === "doctor") {
      assessments = await db
        .collection("assessments")
        .find({})
        .sort({
          createdAt: -1,
        })
        .toArray();
    }

    // ==================================================
    // INVALID ROLE
    // ==================================================
    else {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid account role.",
        },
        {
          status: 403,
        },
      );
    }

    // ==================================================
    // FORMAT MONGODB IDs
    // ==================================================

    const formattedAssessments = assessments.map((assessment) => ({
      ...assessment,

      _id: assessment._id.toString(),

      // Make sure older assessments
      // also return an array.
      possibleConditions: Array.isArray(assessment.possibleConditions)
        ? assessment.possibleConditions
        : [],
    }));

    return NextResponse.json({
      success: true,

      assessments: formattedAssessments,
    });
  } catch (error) {
    console.error("Assessment fetch error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch assessments.",
      },
      {
        status: 500,
      },
    );
  }
}
