import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sessionCookie, verifySession } from "@/lib/session";

export async function getSessionUser() {
  const store = await cookies();
  const token = store.get(sessionCookie.name)?.value;
  const payload = await verifySession(token);
  if (!payload) return null;

  const user = await prisma.adminUser.findUnique({ where: { id: payload.uid } });
  if (!user) return null;
  // A new password raises the epoch, which signs out every older sign-in of this login.
  if ((payload.epoch ?? 0) !== user.sessionEpoch) return null;
  return user;
}

export type AdminUser = NonNullable<Awaited<ReturnType<typeof getSessionUser>>>;

/** The person who runs the site: makes the admin logins and gets the assistant requests. */
export const isMain = (user: { role: string } | null | undefined) => user?.role === "main";

/** For main-only pages: anyone else goes back to the admin home. */
export async function requireMain() {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (!isMain(user)) redirect("/admin");
  return user;
}
