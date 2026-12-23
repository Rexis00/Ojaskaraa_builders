"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser, isMain } from "@/lib/auth";
import { later } from "@/lib/homeAutomation";
import { prisma } from "@/lib/prisma";
import { notifyAdminIds } from "@/lib/push";

const short = (text: string, n = 110) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);

/** The business owner asks for something. Photos follow one by one (see /api/admin/assistant-photo). */
export async function sendRequest(formData: FormData): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  if (isMain(user)) return { ok: false, error: "Requests are for the business owner's login." };
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { ok: false, error: "Please write what needs to be done." };
  if (body.length > 4000) return { ok: false, error: "That is too long. Please keep it under 4,000 letters." };
  // A gentle stop if a button is pressed again and again.
  const lastMinute = await prisma.assistantRequest.count({ where: { fromId: user.id, createdAt: { gt: new Date(Date.now() - 60_000) } } });
  if (lastMinute >= 5) return { ok: false, error: "Please wait a minute before sending more." };

  const request = await prisma.assistantRequest.create({
    data: { fromId: user.id, fromName: user.name || user.email, body },
    select: { id: true },
  });
  revalidatePath("/admin/assistant");
  return { ok: true, id: request.id };
}

/** Called once the request and its photos have all arrived: tells the main account. */
export async function requestSent(id: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const request = await prisma.assistantRequest.findFirst({
    where: { id, fromId: user.id },
    select: { body: true, fromName: true, _count: { select: { photos: true } } },
  });
  if (!request) return;
  const mains = await prisma.adminUser.findMany({ where: { role: "main" }, select: { id: true } });
  const photos = request._count.photos;
  later(() =>
    notifyAdminIds(
      mains.map((m) => m.id),
      {
        title: `New request from ${request.fromName}`,
        body: short(request.body) + (photos ? ` (${photos} photo${photos === 1 ? "" : "s"})` : ""),
        url: "/admin/assistant",
        tag: `request-${id}`,
      },
    ),
  );
  revalidatePath("/admin", "layout");
}

/** The main account moves a request along. "Done" tells the person who asked, with the reply. */
export async function setRequestStatus(id: string, status: "new" | "doing" | "done", reply?: string): Promise<{ ok: boolean; error?: string }> {
  const user = await getSessionUser();
  if (!isMain(user)) return { ok: false, error: "Only the main account can do this." };
  const request = await prisma.assistantRequest.findUnique({ where: { id } });
  if (!request) return { ok: false, error: "That request no longer exists." };
  const note = (reply ?? "").trim().slice(0, 1000) || null;

  await prisma.assistantRequest.update({
    where: { id },
    data: {
      status,
      ...(status === "done" ? { doneAt: new Date(), reply: note } : { doneAt: null }),
    },
  });
  if (status === "done" && request.status !== "done") {
    later(() =>
      notifyAdminIds([request.fromId], {
        title: "Done ✓",
        body: note ? short(note) : short(request.body, 90),
        url: "/admin/assistant",
        tag: `request-${id}`,
      }),
    );
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** The main account clears away an old request (its photos go too). */
export async function deleteRequest(id: string): Promise<void> {
  const user = await getSessionUser();
  if (!isMain(user)) return;
  await prisma.assistantRequest.deleteMany({ where: { id } });
  revalidatePath("/admin", "layout");
}
