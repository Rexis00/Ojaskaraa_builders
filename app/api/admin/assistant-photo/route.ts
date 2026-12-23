import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX = 3 * 1024 * 1024;
const MAX_PHOTOS = 10;
const isJpeg = (b: Buffer) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/** One photo for a request the signed-in person just sent, already resized to JPEG by the browser. */
export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const photo = form?.get("photo");
  const small = form?.get("thumb");
  const requestId = form?.get("requestId");
  const [width, height, order] = ["width", "height", "order"].map((k) => Math.round(Number(form?.get(k))));
  if (!(photo instanceof File) || !(small instanceof File) || typeof requestId !== "string" || !(width > 0) || !(height > 0)) {
    return NextResponse.json({ error: "The photo did not arrive properly." }, { status: 400 });
  }
  if (photo.size > MAX || small.size > MAX) return NextResponse.json({ error: "That photo is too large." }, { status: 413 });

  // Only to your own request, and only while it is fresh.
  const owner = await prisma.assistantRequest.findFirst({
    where: { id: requestId, fromId: user.id, createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } },
    select: { _count: { select: { photos: true } } },
  });
  if (!owner) return NextResponse.json({ error: "That request can no longer take photos." }, { status: 404 });
  if (owner._count.photos >= MAX_PHOTOS) return NextResponse.json({ error: `Up to ${MAX_PHOTOS} photos per request.` }, { status: 400 });

  const [data, thumb] = await Promise.all([photo, small].map(async (f) => Buffer.from(await f.arrayBuffer())));
  if (!isJpeg(data) || !isJpeg(thumb)) return NextResponse.json({ error: "That file is not a photo." }, { status: 400 });

  const { id } = await prisma.assistantPhoto.create({
    data: { requestId, width, height, data, thumb, order: order || 0 },
    select: { id: true },
  });
  return NextResponse.json({ id });
}
