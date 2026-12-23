import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { clearFailures, noteFailure, tooManyFailures } from "@/lib/loginGuard";
import { sessionCookie, signSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const guard = `admin:${email}`;
  if (await tooManyFailures(guard)) {
    return NextResponse.json({ error: "Too many wrong tries. Please wait 15 minutes." }, { status: 429 });
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user) {
    await noteFailure(guard);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await noteFailure(guard);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  await clearFailures(guard);
  const token = await signSession({ uid: user.id, epoch: user.sessionEpoch });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie.name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionCookie.maxAge,
  });
  return response;
}
