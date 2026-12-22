"use server";

import bcrypt from "bcryptjs";
import { clientWrote } from "@/lib/homeAutomation";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStrings } from "@/components/clients/portal/lang";
import { LANG_COOKIE, langOf } from "@/components/clients/portal/strings";
import { endClientSession, getClient, startClientSession } from "@/lib/clientAuth";
import { clearFailures, noteFailure, tooManyFailures } from "@/lib/loginGuard";
import { prisma } from "@/lib/prisma";

export type Outcome = { error?: string; done?: string };

// Compared against when the username is unknown, so both cases take the same time.
const NOBODY = bcrypt.hashSync("nobody", 11);

export async function signIn(form: FormData): Promise<Outcome> {
  const { t } = await getStrings();
  const username = String(form.get("username") ?? "").trim().toLowerCase().slice(0, 80);
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!username || !password) return { error: t.needBoth };

  const guard = `client:${username}`;
  if (await tooManyFailures(guard)) return { error: t.tooManyTries };

  const client = await prisma.client.findUnique({ where: { username } });
  const right = await bcrypt.compare(password, client?.passwordHash ?? NOBODY);
  if (!client || !right) {
    await noteFailure(guard);
    return { error: t.wrongLogin };
  }
  if (!client.active) return { error: t.loginOff };

  await clearFailures(guard);
  await startClientSession(client);
  redirect("/client");
}

export async function signOut() {
  await endClientSession();
  redirect("/client/login");
}

/** Remembers English or Nepali for a year. Only these two values are ever stored. */
export async function setLang(lang: string) {
  (await cookies()).set(LANG_COOKIE, langOf(lang), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  // Notifications follow the language too.
  const client = await getClient();
  if (client) await prisma.pushSubscription.updateMany({ where: { audience: "client", ownerId: client.id }, data: { lang: langOf(lang) } });
  revalidatePath("/client", "layout");
}

export async function changePassword(form: FormData): Promise<Outcome> {
  const client = await getClient();
  if (!client) redirect("/client/login");
  const { t } = await getStrings();
  const current = String(form.get("current") ?? "").slice(0, 200);
  const next = String(form.get("next") ?? "");
  if (next.length < 8 || next.length > 72) return { error: t.shortPassword };

  const guard = `client:${client.username}`;
  if (await tooManyFailures(guard)) return { error: t.tooManyWait };
  if (!(await bcrypt.compare(current, client.passwordHash))) {
    await noteFailure(guard);
    return { error: t.currentWrong };
  }
  const updated = await prisma.client.update({
    where: { id: client.id },
    data: { passwordHash: await bcrypt.hash(next, 11), sessionEpoch: { increment: 1 } },
  });
  await startClientSession(updated);
  return { done: t.passwordChanged };
}

export async function sendMessage(homeId: string, form: FormData): Promise<Outcome> {
  const client = await getClient();
  if (!client) redirect("/client/login");
  const { t } = await getStrings();
  const body = String(form.get("body") ?? "").trim().slice(0, 2000);
  if (!body) return { error: t.writeFirst };

  const home = await prisma.home.findFirst({ where: { id: homeId, clientId: client.id }, select: { id: true } });
  if (!home) return { error: t.noSuchHome };
  const recent = await prisma.homeMessage.count({
    where: { homeId, from: "client", createdAt: { gt: new Date(Date.now() - 60 * 60_000) } },
  });
  if (recent >= 20) return { error: t.tooManyMessages };

  await prisma.homeMessage.create({ data: { homeId, from: "client", body } });
  clientWrote(homeId, client.name, body);
  revalidatePath(`/client/${homeId}`);
  return { done: t.sent };
}
