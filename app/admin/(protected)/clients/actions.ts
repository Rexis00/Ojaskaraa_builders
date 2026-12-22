"use server";

import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { DEFAULT_STAGES, STAGE_STATUS, safeLink } from "@/lib/homes";
import { stageFinished, teamReplied, updatePublished } from "@/lib/homeAutomation";
import { prisma } from "@/lib/prisma";

export type LoginDetails = { username: string; password: string };
export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; error: string };

async function requireUser() {
  if (!(await getSessionUser())) throw new Error("Unauthorized");
}

function refresh(homeId?: string) {
  revalidatePath("/admin/clients");
  if (homeId) revalidatePath(`/admin/clients/${homeId}`);
}

const text = (f: FormData, name: string, max = 200) => {
  const v = f.get(name);
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
};
const date = (f: FormData, name: string) => {
  const v = text(f, name);
  const d = v ? new Date(`${v}T00:00:00Z`) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
};

// No letters or digits that are easy to misread, since clients may type this by hand.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const newPassword = () => Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export async function createClientHome(form: FormData): Promise<Result<{ login: LoginDetails; homeId: string }>> {
  await requireUser();
  const name = text(form, "name");
  const title = text(form, "title");
  const username = text(form, "username", 40)?.toLowerCase();
  if (!name || !title || !username) return { ok: false, error: "Please fill in the client's name, username and home." };
  if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(username)) {
    return { ok: false, error: "The username needs at least 3 letters or numbers, with no spaces." };
  }
  if (await prisma.client.findUnique({ where: { username } })) {
    return { ok: false, error: "That username is already taken. Please choose another." };
  }

  const password = newPassword();
  const client = await prisma.client.create({
    data: {
      name,
      username,
      phone: text(form, "phone", 40),
      passwordHash: await bcrypt.hash(password, 11),
      homes: {
        create: {
          title,
          location: text(form, "location"),
          startDate: date(form, "startDate"),
          targetDate: date(form, "targetDate"),
          stages: { create: DEFAULT_STAGES.map((stage, order) => ({ name: stage, order })) },
        },
      },
    },
    include: { homes: true },
  });
  refresh();
  return { ok: true, login: { username, password }, homeId: client.homes[0].id };
}

export async function addHome(clientId: string, form: FormData) {
  await requireUser();
  const title = text(form, "title");
  if (!title) return;
  const home = await prisma.home.create({
    data: {
      clientId,
      title,
      location: text(form, "location"),
      stages: { create: DEFAULT_STAGES.map((stage, order) => ({ name: stage, order })) },
    },
  });
  refresh();
  redirect(`/admin/clients/${home.id}`);
}

export async function resetPassword(clientId: string): Promise<LoginDetails> {
  await requireUser();
  const password = newPassword();
  const client = await prisma.client.update({
    where: { id: clientId },
    data: { passwordHash: await bcrypt.hash(password, 11), sessionEpoch: { increment: 1 } },
  });
  await prisma.loginFailure.deleteMany({ where: { key: `client:${client.username}` } });
  // Phones signed in with the old password stop getting notifications.
  await prisma.pushSubscription.deleteMany({ where: { audience: "client", ownerId: clientId } });
  return { username: client.username, password };
}

export async function setClientActive(clientId: string, homeId: string, active: boolean) {
  await requireUser();
  await prisma.client.update({ where: { id: clientId }, data: { active } });
  if (!active) await prisma.pushSubscription.deleteMany({ where: { audience: "client", ownerId: clientId } });
  refresh(homeId);
}

export async function updateHome(homeId: string, form: FormData) {
  await requireUser();
  const home = await prisma.home.findUniqueOrThrow({ where: { id: homeId } });
  await prisma.home.update({
    where: { id: homeId },
    data: {
      title: text(form, "title") ?? home.title,
      location: text(form, "location"),
      startDate: date(form, "startDate"),
      targetDate: date(form, "targetDate"),
      finished: form.get("finished") === "on",
      client: { update: { name: text(form, "name") ?? undefined, phone: text(form, "phone", 40) } },
    },
  });
  refresh(homeId);
}

export async function deleteHome(homeId: string) {
  await requireUser();
  const home = await prisma.home.delete({ where: { id: homeId } });
  // The login goes with the client's last home.
  if (!(await prisma.home.count({ where: { clientId: home.clientId } }))) {
    await prisma.client.delete({ where: { id: home.clientId } });
    await prisma.pushSubscription.deleteMany({ where: { audience: "client", ownerId: home.clientId } });
  }
  refresh();
  redirect("/admin/clients");
}

/* Stages */

export async function setStageStatus(homeId: string, stageId: string, status: string) {
  await requireUser();
  if (!(status in STAGE_STATUS)) return;
  await prisma.homeStage.update({
    where: { id: stageId, homeId },
    data: { status, doneAt: status === "done" ? new Date() : null },
  });
  if (status === "done") await stageFinished(homeId, stageId);
  refresh(homeId);
}

export async function addStage(homeId: string, form: FormData) {
  await requireUser();
  const name = text(form, "name", 80);
  if (!name) return;
  const last = await prisma.homeStage.aggregate({ where: { homeId }, _max: { order: true } });
  await prisma.homeStage.create({ data: { homeId, name, order: (last._max.order ?? -1) + 1 } });
  refresh(homeId);
}

export async function editStage(homeId: string, stageId: string, form: FormData) {
  await requireUser();
  const name = text(form, "name", 80);
  const doneAt = date(form, "doneAt");
  if (name) {
    await prisma.homeStage.update({ where: { id: stageId, homeId }, data: { name, ...(doneAt ? { doneAt } : {}) } });
  }
  refresh(homeId);
}

export async function moveStage(homeId: string, stageId: string, by: -1 | 1) {
  await requireUser();
  const stages = await prisma.homeStage.findMany({ where: { homeId }, orderBy: { order: "asc" } });
  const i = stages.findIndex((s) => s.id === stageId);
  const other = stages[i + by];
  if (i < 0 || !other) return;
  await prisma.$transaction([
    prisma.homeStage.update({ where: { id: stageId }, data: { order: other.order } }),
    prisma.homeStage.update({ where: { id: other.id }, data: { order: stages[i].order } }),
  ]);
  refresh(homeId);
}

export async function deleteStage(homeId: string, stageId: string) {
  await requireUser();
  await prisma.homeStage.delete({ where: { id: stageId, homeId } });
  await prisma.homePayment.updateMany({ where: { homeId, stageId }, data: { stageId: null } });
  refresh(homeId);
}

/* Updates: saved hidden, photos uploaded one by one, then shown to the client. */

export async function createUpdate(homeId: string, form: FormData): Promise<Result<{ id: string }>> {
  await requireUser();
  const title = text(form, "title", 120);
  if (!title) return { ok: false, error: "Please write what was done." };
  const video = text(form, "videoUrl", 500);
  const videoUrl = video ? safeLink(video) : null;
  if (video && !videoUrl) return { ok: false, error: "The video link must start with https://" };

  const stageId = text(form, "stageId");
  const stage = stageId ? await prisma.homeStage.findFirst({ where: { id: stageId, homeId } }) : null;
  if (stage?.status === "todo") await prisma.homeStage.update({ where: { id: stage.id }, data: { status: "doing" } });

  const day = date(form, "date");
  const update = await prisma.homeUpdate.create({
    data: { homeId, title, body: text(form, "body", 3000), videoUrl, stageId: stage?.id, date: day ?? new Date() },
  });
  return { ok: true, id: update.id };
}

export async function setUpdatePublished(homeId: string, updateId: string, published: boolean) {
  await requireUser();
  await prisma.homeUpdate.update({ where: { id: updateId, homeId }, data: { published } });
  if (published) await updatePublished(homeId, updateId);
  refresh(homeId);
}

export async function deleteUpdate(homeId: string, updateId: string) {
  await requireUser();
  await prisma.homeUpdate.delete({ where: { id: updateId, homeId } });
  refresh(homeId);
}

/* Payments: a record only. No money moves through the site. */

export async function addPayment(homeId: string, form: FormData) {
  await requireUser();
  const label = text(form, "label", 120);
  const amount = Math.round(Number(String(form.get("amount") ?? "").replace(/[,\s]/g, "")));
  if (!label || !Number.isFinite(amount) || amount <= 0 || amount > 2_000_000_000) return;
  const order = await prisma.homePayment.count({ where: { homeId } });
  const dueDate = date(form, "dueDate");
  // "Due when this stage is finished", used only when no date is given.
  const stageId = text(form, "stageId");
  const stage = !dueDate && stageId ? await prisma.homeStage.findFirst({ where: { id: stageId, homeId } }) : null;
  await prisma.homePayment.create({ data: { homeId, label, amount, dueDate, stageId: stage?.id ?? null, order } });
  if (stage?.status === "done") await stageFinished(homeId, stage.id);
  refresh(homeId);
}

export async function setPaymentPaid(homeId: string, paymentId: string, paid: boolean) {
  await requireUser();
  await prisma.homePayment.update({ where: { id: paymentId, homeId }, data: { paidAt: paid ? new Date() : null } });
  refresh(homeId);
}

export async function deletePayment(homeId: string, paymentId: string) {
  await requireUser();
  await prisma.homePayment.delete({ where: { id: paymentId, homeId } });
  refresh(homeId);
}

export async function deleteDocument(homeId: string, documentId: string) {
  await requireUser();
  await prisma.homeDocument.delete({ where: { id: documentId, homeId } });
  refresh(homeId);
}

/* Cameras */

export async function addCamera(homeId: string, form: FormData): Promise<Result> {
  await requireUser();
  const name = text(form, "name", 80);
  const kind = form.get("kind") === "embed" ? "embed" : "app";
  const typed = text(form, "url", 1000);
  const url = typed ? safeLink(typed) : null;
  if (!name) return { ok: false, error: "Please name the camera, for example Front gate." };
  if (typed && !url) {
    return { ok: false, error: "Use a link that starts with https:// and has no password or home-network address in it." };
  }
  if (kind === "embed" && !url) return { ok: false, error: "To play on the page, the camera needs a web link." };
  const order = await prisma.homeCamera.count({ where: { homeId } });
  await prisma.homeCamera.create({ data: { homeId, name, kind, url, note: text(form, "note", 600), order } });
  refresh(homeId);
  return { ok: true };
}

export async function deleteCamera(homeId: string, cameraId: string) {
  await requireUser();
  await prisma.homeCamera.delete({ where: { id: cameraId, homeId } });
  refresh(homeId);
}

/* Messages */

export async function replyToClient(homeId: string, form: FormData) {
  await requireUser();
  const body = text(form, "body", 2000);
  if (!body) return;
  await prisma.homeMessage.create({ data: { homeId, from: "team", body } });
  await teamReplied(homeId, body);
  await markMessagesRead(homeId);
}

export async function markMessagesRead(homeId: string) {
  await requireUser();
  await prisma.homeMessage.updateMany({ where: { homeId, from: "client", readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/admin", "layout");
}
