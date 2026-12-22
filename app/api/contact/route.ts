import { NextRequest, NextResponse } from "next/server";
import { newEnquiry } from "@/lib/homeAutomation";
import { prisma } from "@/lib/prisma";

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // The form hides this field from people, so only automated senders fill it.
  if (text(body.website, 10)) return NextResponse.json({ ok: true });

  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const phone = text(body.phone, 40);
  const message = text(body.message, 4000);

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Please fill in your name, email and message." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Please check your email address." }, { status: 400 });
  }

  try {
    // Counted in the database because server instances don't share memory.
    const [mine, everyone] = await Promise.all([
      prisma.enquiry.count({ where: { email, createdAt: { gt: new Date(Date.now() - 10 * 60_000) } } }),
      prisma.enquiry.count({ where: { createdAt: { gt: new Date(Date.now() - 60 * 60_000) } } }),
    ]);
    if (mine >= 3 || everyone >= 60) {
      return NextResponse.json({ error: "Too many messages in a short time." }, { status: 429 });
    }
    await prisma.enquiry.create({ data: { name, email, phone: phone || null, message } });
    newEnquiry(name, message);
  } catch (error) {
    console.error("Could not save an enquiry:", error);
    return NextResponse.json({ error: "Your message could not be sent." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
