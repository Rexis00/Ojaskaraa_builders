import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clientSessionCookie, signSession, verifySession } from "@/lib/session";

/** The signed-in client, or null. Switching a client off, or changing their password, ends their sessions. */
export async function getClient() {
  const token = (await cookies()).get(clientSessionCookie.name)?.value;
  const session = await verifySession(token, "client");
  if (!session) return null;
  const client = await prisma.client.findUnique({ where: { id: session.uid } });
  if (!client || !client.active || client.sessionEpoch !== session.epoch) return null;
  return client;
}

export async function requireClient() {
  return (await getClient()) ?? redirect("/client/login");
}

export async function startClientSession(client: { id: string; sessionEpoch: number }) {
  (await cookies()).set(clientSessionCookie.name, await signSession({ uid: client.id, epoch: client.sessionEpoch }, "client"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: clientSessionCookie.maxAge,
  });
}

export async function endClientSession() {
  (await cookies()).delete(clientSessionCookie.name);
}
