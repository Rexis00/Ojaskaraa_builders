import { prisma } from "@/lib/prisma";
import { FinalCta } from "@/components/home/FinalCta";

/** The closing invitation at the foot of inner pages, so none of them is a dead end. */
export async function PageCta({ title, body }: { title: string; body: string }) {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" }, select: { phone: true } });
  return <FinalCta title={title} body={body} phone={settings?.phone} />;
}
