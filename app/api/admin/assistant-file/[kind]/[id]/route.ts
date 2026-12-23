import { NextRequest } from "next/server";
import { getSessionUser, isMain } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** A request's photo: for the main account, or for the person who sent it. Anyone else gets a 404. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const missing = new Response("Not found", { status: 404 });
  const user = await getSessionUser();
  if (!user || (kind !== "photo" && kind !== "thumb")) return missing;

  const photo = await prisma.assistantPhoto.findFirst({
    where: { id, ...(isMain(user) ? {} : { request: { fromId: user.id } }) },
    select: { data: kind === "photo", thumb: kind === "thumb" },
  });
  const bytes = photo?.data ?? photo?.thumb;
  if (!bytes) return missing;
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, max-age=3600",
      Vary: "Cookie",
      "X-Robots-Tag": "noindex",
    },
  });
}
