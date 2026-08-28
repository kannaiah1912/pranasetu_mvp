import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";
import { createSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const role = body.role;

    // Validate input
    if (!email || !password || !role) {
      return NextResponse.json(
        {
          success: false,
          message: "Email, password, and account type are required.",
        },
        { status: 400 },
      );
    }

    // Validate role
    if (role !== "patient" && role !== "doctor") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid account type.",
        },
        { status: 400 },
      );
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("pranasetu");

    // Find user
    const user = await db.collection("users").findOne({
      email,
      role,
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 },
      );
    }

    // Verify password
    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 },
      );
    }

    // Prepare user information
    const userData = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role as "patient" | "doctor",
    };

    // Create JWT session
    const token = await createSessionToken(userData);

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
      user: userData,
    });

    // Store JWT in secure HTTP-only cookie
    response.cookies.set("pranasetu_session", token, {
      httpOnly: true,

      secure: process.env.NODE_ENV === "production",

      sameSite: "lax",

      path: "/",

      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
