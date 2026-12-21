import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 8;

/** True once an account has had too many wrong passwords in the last 15 minutes. */
export async function tooManyFailures(key: string) {
  const since = new Date(Date.now() - WINDOW_MS);
  return (await prisma.loginFailure.count({ where: { key, createdAt: { gt: since } } })) >= MAX_FAILURES;
}

export async function noteFailure(key: string) {
  await prisma.loginFailure.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - WINDOW_MS) } } });
  await prisma.loginFailure.create({ data: { key: key.slice(0, 200) } });
}

export async function clearFailures(key: string) {
  await prisma.loginFailure.deleteMany({ where: { key } });
}
