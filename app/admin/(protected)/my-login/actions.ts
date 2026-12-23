"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sessionCookie, signSession } from "@/lib/session";

type Result = { ok: true } | { ok: false; error: string };

/** Anyone signed in to the admin can change their own password. Other phones are signed out; this one stays in. */
export async function changeMyPassword(formData: FormData): Promise<Result> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const again = String(formData.get("again") ?? "");
  if (!(await bcrypt.compare(current, user.passwordHash))) return { ok: false, error: "Your current password is not right." };
  if (next.length < 8) return { ok: false, error: "The new password needs at least 8 letters or numbers." };
  if (next.length > 200) return { ok: false, error: "That password is too long." };
  if (next !== again) return { ok: false, error: "The two new passwords are not the same." };
  if (next === current) return { ok: false, error: "Choose a password different from the current one." };

  const updated = await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 11), sessionEpoch: { increment: 1 } },
  });
  const store = await cookies();
  store.set(sessionCookie.name, await signSession({ uid: user.id, epoch: updated.sessionEpoch }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionCookie.maxAge,
  });
  return { ok: true };
}
