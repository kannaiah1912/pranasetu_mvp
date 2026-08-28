import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const role = body.role;

    // Validate input
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required.",
        },
        { status: 400 },
      );
    }

    // Only allow these roles
    if (role !== "patient" && role !== "doctor") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid account type.",
        },
        { status: 400 },
      );
    }

    // Basic password requirement
    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 6 characters.",
        },
        { status: 400 },
      );
    }

    const client = await clientPromise;
    const db = client.db("pranasetu");

    const users = db.collection("users");

    // Check whether email already exists
    const existingUser = await users.findOne({
      email,
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 },
      );
    }

    // Hash password before storing it
    const passwordHash = await bcrypt.hash(password, 12);

    const user = {
      name,
      email,
      passwordHash,
      role,
      createdAt: new Date(),
    };

    const result = await users.insertOne(user);

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        userId: result.insertedId.toString(),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while creating the account.",
      },
      { status: 500 },
    );
  }
}
