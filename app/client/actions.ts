"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endClientSession, getClient, startClientSession } from "@/lib/clientAuth";
import { clearFailures, noteFailure, tooManyFailures } from "@/lib/loginGuard";
import { prisma } from "@/lib/prisma";

export type Outcome = { error?: string; done?: string };

const WRONG = "That username and password don’t match. Please check them, or ask us for a new password.";
// Compared against when the username is unknown, so both cases take the same time.
const NOBODY = bcrypt.hashSync("nobody", 11);

export async function signIn(form: FormData): Promise<Outcome> {
  const username = String(form.get("username") ?? "").trim().toLowerCase().slice(0, 80);
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!username || !password) return { error: "Please enter your username and password." };

  const guard = `client:${username}`;
  if (await tooManyFailures(guard)) return { error: "Too many wrong tries. Please wait 15 minutes, or call us." };

  const client = await prisma.client.findUnique({ where: { username } });
  const right = await bcrypt.compare(password, client?.passwordHash ?? NOBODY);
  if (!client || !right) {
    await noteFailure(guard);
    return { error: WRONG };
  }
  if (!client.active) return { error: "This login is switched off. Please call us." };

  await clearFailures(guard);
  await startClientSession(client);
  redirect("/client");
}

export async function signOut() {
  await endClientSession();
  redirect("/client/login");
}

export async function changePassword(form: FormData): Promise<Outcome> {
  const client = await getClient();
  if (!client) redirect("/client/login");
  const current = String(form.get("current") ?? "").slice(0, 200);
  const next = String(form.get("next") ?? "");
  if (next.length < 8 || next.length > 72) return { error: "Please choose at least 8 characters." };

  const guard = `client:${client.username}`;
  if (await tooManyFailures(guard)) return { error: "Too many wrong tries. Please wait 15 minutes." };
  if (!(await bcrypt.compare(current, client.passwordHash))) {
    await noteFailure(guard);
    return { error: "Your current password isn’t right." };
  }
  const updated = await prisma.client.update({
    where: { id: client.id },
    data: { passwordHash: await bcrypt.hash(next, 11), sessionEpoch: { increment: 1 } },
  });
  await startClientSession(updated);
  return { done: "Your password is changed. Any other phone or computer has been signed out." };
}

export async function sendMessage(homeId: string, form: FormData): Promise<Outcome> {
  const client = await getClient();
  if (!client) redirect("/client/login");
  const body = String(form.get("body") ?? "").trim().slice(0, 2000);
  if (!body) return { error: "Please write a message first." };

  const home = await prisma.home.findFirst({ where: { id: homeId, clientId: client.id }, select: { id: true } });
  if (!home) return { error: "We couldn’t find that home." };
  const recent = await prisma.homeMessage.count({
    where: { homeId, from: "client", createdAt: { gt: new Date(Date.now() - 60 * 60_000) } },
  });
  if (recent >= 20) return { error: "That is a lot of messages in an hour. Please call us instead." };

  await prisma.homeMessage.create({ data: { homeId, from: "client", body } });
  revalidatePath(`/client/${homeId}`);
  return { done: "Sent. We will answer here." };
}
