import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { verifySessionToken } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const token = request.cookies.get("pranasetu_session")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in.",
        },
        { status: 401 },
      );
    }

    const session = await verifySessionToken(token);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Session expired or invalid.",
        },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid assessment ID.",
        },
        { status: 400 },
      );
    }

    const client = await clientPromise;

    const db = client.db("pranasetu");

    const assessment = await db.collection("assessments").findOne({
      _id: new ObjectId(id),
    });

    if (!assessment) {
      return NextResponse.json(
        {
          success: false,
          message: "Assessment not found.",
        },
        { status: 404 },
      );
    }

    // ========================================
    // PATIENT ACCESS
    // ========================================

    if (session.role === "patient") {
      /*
       * A patient can ONLY see their own
       * assessment.
       */

      if (assessment.patientId !== session.id) {
        return NextResponse.json(
          {
            success: false,
            message: "You are not authorized to view this assessment.",
          },
          { status: 403 },
        );
      }

      return NextResponse.json({
        success: true,

        assessment: {
          ...assessment,

          _id: assessment._id.toString(),
        },
      });
    }

    // ========================================
    // DOCTOR ACCESS
    // ========================================

    if (session.role === "doctor") {
      /*
       * Doctors can view patient
       * assessments.
       */

      return NextResponse.json({
        success: true,

        assessment: {
          ...assessment,

          _id: assessment._id.toString(),
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Invalid account role.",
      },
      { status: 403 },
    );
  } catch (error) {
    console.error("Assessment details error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load assessment.",
      },
      { status: 500 },
    );
  }
}
