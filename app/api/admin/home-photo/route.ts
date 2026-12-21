import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX = 3 * 1024 * 1024;
const isJpeg = (b: Buffer) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/** One progress photo, already resized to JPEG by the browser (see UpdateComposer). */
export async function POST(request: NextRequest) {
  if (!(await getSessionUser())) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const photo = form?.get("photo");
  const small = form?.get("thumb");
  const updateId = form?.get("updateId");
  const [width, height, order] = ["width", "height", "order"].map((k) => Math.round(Number(form?.get(k))));
  if (!(photo instanceof File) || !(small instanceof File) || typeof updateId !== "string" || !(width > 0) || !(height > 0)) {
    return NextResponse.json({ error: "The photo did not arrive properly." }, { status: 400 });
  }
  if (photo.size > MAX || small.size > MAX) return NextResponse.json({ error: "That photo is too large." }, { status: 413 });

  const [data, thumb] = await Promise.all([photo, small].map(async (f) => Buffer.from(await f.arrayBuffer())));
  if (!isJpeg(data) || !isJpeg(thumb)) return NextResponse.json({ error: "That file is not a photo." }, { status: 400 });
  if (!(await prisma.homeUpdate.count({ where: { id: updateId } }))) {
    return NextResponse.json({ error: "That update no longer exists." }, { status: 404 });
  }

  const { id } = await prisma.homePhoto.create({
    data: { updateId, width, height, data, thumb, order: order || 0 },
    select: { id: true },
  });
  return NextResponse.json({ id });
}
