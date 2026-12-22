import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getClient } from "@/lib/clientAuth";
import { prisma } from "@/lib/prisma";
import { isPushEndpoint } from "@/lib/push";
import { getLang } from "@/components/clients/portal/lang";

/** A phone turns notifications on (POST) or off (DELETE) for the person signed in on it. */

const KEY = /^[A-Za-z0-9_-]{16,200}={0,2}$/;
const MAX_DEVICES = 10;

async function who(audience: unknown) {
  if (audience === "admin") {
    const user = await getSessionUser();
    return user ? { audience: "admin" as const, ownerId: user.id, lang: "en" } : null;
  }
  if (audience === "client") {
    const client = await getClient();
    return client ? { audience: "client" as const, ownerId: client.id, lang: await getLang() } : null;
  }
  return null;
}

function sameSite(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  if (!sameSite(request)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const body = await request.json().catch(() => null);
  const person = await who(body?.audience);
  if (!person) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const sub = body?.subscription;
  const endpoint = sub?.endpoint;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (!isPushEndpoint(endpoint) || typeof p256dh !== "string" || typeof auth !== "string" || !KEY.test(p256dh) || !KEY.test(auth)) {
    return NextResponse.json({ error: "This phone's notification details look wrong." }, { status: 400 });
  }

  await prisma.pushSubscription.upsert({
    where: { endpoint },
    update: { p256dh, auth, ...person },
    create: { endpoint, p256dh, auth, ...person },
  });
  // Keep only the newest few devices per person.
  const old = await prisma.pushSubscription.findMany({
    where: { audience: person.audience, ownerId: person.ownerId },
    orderBy: { createdAt: "desc" },
    skip: MAX_DEVICES,
    select: { id: true },
  });
  if (old.length) await prisma.pushSubscription.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  if (!sameSite(request)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const body = await request.json().catch(() => null);
  const person = await who(body?.audience);
  if (!person || typeof body?.endpoint !== "string") return NextResponse.json({ ok: true });
  await prisma.pushSubscription.deleteMany({ where: { endpoint: body.endpoint, ownerId: person.ownerId } });
  return NextResponse.json({ ok: true });
}
