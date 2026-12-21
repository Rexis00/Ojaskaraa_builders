import { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getClient } from "@/lib/clientAuth";
import { prisma } from "@/lib/prisma";

/**
 * The only way to open a client's photo or paper. The admin may open all of
 * them; a client only those of their own homes, and photos only once their
 * update is shown. Anyone else gets the same 404 as for a file that isn't there.
 */
export async function GET(_: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const missing = new Response("Not found", { status: 404 });
  const admin = await getSessionUser();
  const client = admin ? null : await getClient();
  if (!admin && !client) return missing;
  const mine = client ? { clientId: client.id } : {};

  if (kind === "photo" || kind === "thumb") {
    const photo = await prisma.homePhoto.findFirst({
      where: { id, update: { home: mine, ...(client ? { published: true } : {}) } },
      select: { data: kind === "photo", thumb: kind === "thumb" },
    });
    const bytes = photo?.data ?? photo?.thumb;
    if (!bytes) return missing;
    return send(bytes, "image/jpeg");
  }

  if (kind === "document") {
    const doc = await prisma.homeDocument.findFirst({ where: { id, home: mine } });
    if (!doc) return missing;
    return send(doc.data, doc.mime, `inline; filename*=UTF-8''${encodeURIComponent(doc.name)}`);
  }
  return missing;
}

function send(bytes: Uint8Array, mime: string, disposition?: string) {
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(bytes.length),
      // Kept by this person's own browser only, never by a shared cache.
      "Cache-Control": "private, max-age=3600",
      Vary: "Cookie",
      "X-Robots-Tag": "noindex",
      ...(disposition ? { "Content-Disposition": disposition } : {}),
    },
  });
}
