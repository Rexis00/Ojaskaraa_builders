import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { HomePortal } from "@/components/clients/portal/HomePortal";
import { pushPublicKey } from "@/lib/push";
import { getLang } from "@/components/clients/portal/lang";
import { getSessionUser } from "@/lib/auth";
import { getClient } from "@/lib/clientAuth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Your home" };

const FIRST_UPDATES = 6;

export default async function ClientHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ all?: string }>;
}) {
  const [{ id }, { all }] = await Promise.all([params, searchParams]);
  const client = await getClient();
  const owned = client ? await prisma.home.count({ where: { id, clientId: client.id } }) : 0;
  // The admin may look at any home; a client only at their own.
  const preview = !owned && !!(await getSessionUser());
  if (!owned && !preview) {
    if (!client) redirect("/client/login");
    notFound();
  }

  const [home, updateCount, settings, lang] = await Promise.all([
    prisma.home.findUnique({
      where: { id },
      include: {
        client: { select: { name: true, username: true, lastSeenAt: true, _count: { select: { homes: true } } } },
        stages: { orderBy: { order: "asc" } },
        updates: {
          where: { published: true },
          orderBy: [{ date: "desc" }, { createdAt: "desc" }],
          take: all ? undefined : FIRST_UPDATES,
          include: {
            stage: { select: { name: true } },
            photos: { orderBy: { order: "asc" }, select: { id: true, width: true, height: true } },
          },
        },
        payments: { orderBy: { order: "asc" } },
        documents: { orderBy: { createdAt: "desc" }, select: { id: true, name: true, createdAt: true } },
        cameras: { orderBy: { order: "asc" } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.homeUpdate.count({ where: { homeId: id, published: true } }),
    prisma.siteSettings.findUnique({ where: { id: "singleton" }, select: { phone: true } }),
    getLang(),
  ]);
  if (!home) notFound();

  if (client && owned && (!client.lastSeenAt || Date.now() - client.lastSeenAt.getTime() > 5 * 60_000)) {
    await prisma.client.update({ where: { id: client.id }, data: { lastSeenAt: new Date() } });
  }

  return <HomePortal home={home} updateCount={updateCount} phone={settings?.phone} preview={preview} lang={lang} pushKey={pushPublicKey()} />;
}
