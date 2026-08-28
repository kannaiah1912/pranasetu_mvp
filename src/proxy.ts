import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = process.env.AUTH_SECRET;

const secretKey = secret ? new TextEncoder().encode(secret) : null;

async function getSession(request: NextRequest) {
  const token = request.cookies.get("pranasetu_session")?.value;

  if (!token || !secretKey) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey);

    return payload;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const session = await getSession(request);

  // =========================
  // DOCTOR DASHBOARD
  // =========================

  if (pathname.startsWith("/doctor/dashboard")) {
    // Not logged in
    if (!session) {
      return NextResponse.redirect(new URL("/doctor/login", request.url));
    }

    // Logged in, but not a doctor
    if (session.role !== "doctor") {
      return NextResponse.redirect(new URL("/patient/login", request.url));
    }
  }

  // =========================
  // PATIENT ASSESSMENT
  // =========================

  if (pathname.startsWith("/assessment")) {
    // Not logged in
    if (!session) {
      return NextResponse.redirect(new URL("/patient/login", request.url));
    }

    // Logged in, but not a patient
    if (session.role !== "patient") {
      return NextResponse.redirect(new URL("/doctor/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/assessment/:path*", "/doctor/dashboard/:path*"],
};
