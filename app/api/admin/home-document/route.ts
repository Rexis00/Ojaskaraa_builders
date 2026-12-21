import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX = 4 * 1024 * 1024;
// Judged by the file's own first bytes, not by what it claims to be.
const KINDS: [mime: string, start: number[]][] = [
  ["application/pdf", [0x25, 0x50, 0x44, 0x46]],
  ["image/jpeg", [0xff, 0xd8, 0xff]],
  ["image/png", [0x89, 0x50, 0x4e, 0x47]],
];

export async function POST(request: NextRequest) {
  if (!(await getSessionUser())) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const homeId = form?.get("homeId");
  const name = String(form?.get("name") ?? "").trim().slice(0, 120);
  if (!(file instanceof File) || typeof homeId !== "string") {
    return NextResponse.json({ error: "Please choose a file." }, { status: 400 });
  }
  if (file.size > MAX) return NextResponse.json({ error: "Please keep files under 4 MB." }, { status: 413 });

  const data = Buffer.from(await file.arrayBuffer());
  const mime = KINDS.find(([, start]) => start.every((byte, i) => data[i] === byte))?.[0];
  if (!mime) return NextResponse.json({ error: "Only PDF, JPG and PNG files work here." }, { status: 400 });
  if (!(await prisma.home.count({ where: { id: homeId } }))) return NextResponse.json({ error: "Home not found." }, { status: 404 });

  await prisma.homeDocument.create({ data: { homeId, name: name || file.name.slice(0, 120), mime, size: data.length, data } });
  revalidatePath(`/admin/clients/${homeId}`);
  return NextResponse.json({ ok: true });
}
