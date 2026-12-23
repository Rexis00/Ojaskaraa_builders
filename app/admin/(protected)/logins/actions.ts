"use server";

import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getSessionUser, isMain } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type AdminLogin = { email: string; password: string };
type Result = { ok: true; login: AdminLogin } | { ok: false; error: string };

// No look-alike letters (l, 1, O, 0), so the password is easy to read out or type from a message.
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newPassword = () => Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function main() {
  const user = await getSessionUser();
  if (!isMain(user)) throw new Error("Only the main account can do this.");
  return user!;
}

/** A login for the business owner (or another admin). The password is shown to the main account once. */
export async function createAdminLogin(formData: FormData): Promise<Result> {
  await main();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!name) return { ok: false, error: "Please write their name." };
  if (!EMAIL.test(email) || email.length > 120) return { ok: false, error: "Please write a proper email address." };
  if (await prisma.adminUser.count({ where: { email } })) return { ok: false, error: "There is already a login with this email." };

  const password = newPassword();
  await prisma.adminUser.create({ data: { name, email, role: "admin", passwordHash: await bcrypt.hash(password, 11) } });
  revalidatePath("/admin/logins");
  return { ok: true, login: { email, password } };
}

/** Forgot their password: a new one, and every phone signed in with the old one is signed out. */
export async function resetAdminPassword(id: string): Promise<Result> {
  await main();
  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target || target.role !== "admin") return { ok: false, error: "That login can't be changed here." };
  const password = newPassword();
  await prisma.adminUser.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(password, 11), sessionEpoch: { increment: 1 } },
  });
  await prisma.pushSubscription.deleteMany({ where: { audience: "admin", ownerId: id } });
  revalidatePath("/admin/logins");
  return { ok: true, login: { email: target.email, password } };
}

/** Removes an admin login for good. Their past requests stay, with their name on them. */
export async function removeAdminLogin(id: string): Promise<{ ok: boolean; error?: string }> {
  await main();
  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target || target.role !== "admin") return { ok: false, error: "That login can't be removed here." };
  await prisma.$transaction([
    prisma.pushSubscription.deleteMany({ where: { audience: "admin", ownerId: id } }),
    prisma.adminUser.delete({ where: { id } }),
  ]);
  revalidatePath("/admin/logins");
  return { ok: true };
}
