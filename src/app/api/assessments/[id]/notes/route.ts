import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { verifySessionToken } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    // Check login session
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

    // Only doctors can add clinical notes
    if (session.role !== "doctor") {
      return NextResponse.json(
        {
          success: false,
          message: "Only doctors can add assessment notes.",
        },
        { status: 403 },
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

    const body = await request.json();

    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    const client = await clientPromise;
    const db = client.db("pranasetu");

    // Make sure assessment exists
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

    // Save doctor notes
    await db.collection("assessments").updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          doctorNotes: notes,
          doctorNotesUpdatedAt: new Date(),
          doctorId: session.id,
          status: "reviewed",
          reviewedAt: new Date(),
          reviewedBy: session.id,
        },
      },
    );

    return NextResponse.json({
      success: true,
      message: "Doctor notes saved successfully.",
    });
  } catch (error) {
    console.error("Doctor notes error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save doctor notes.",
      },
      { status: 500 },
    );
  }
}
