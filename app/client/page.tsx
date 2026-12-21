import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalHeader } from "@/components/clients/portal/PortalHeader";
import { requireClient } from "@/lib/clientAuth";
import { progressOf } from "@/lib/homes";
import { prisma } from "@/lib/prisma";

export default async function ClientStartPage() {
  const client = await requireClient();
  const homes = await prisma.home.findMany({
    where: { clientId: client.id },
    orderBy: [{ finished: "asc" }, { createdAt: "desc" }],
    include: { stages: { orderBy: { order: "asc" } } },
  });
  if (homes.length === 1) redirect(`/client/${homes[0].id}`);

  return (
    <>
      <PortalHeader name={client.name} />
      <main className="mx-auto max-w-3xl px-5 py-14 md:py-20">
        <h1 className="font-serif text-4xl md:text-5xl">Your homes</h1>
        {homes.length === 0 && <p className="mt-6 text-bone/70">Your home will appear here once we add it.</p>}
        <ul className="mt-10 divide-y divide-bone/15 border-y border-bone/15">
          {homes.map((h) => {
            const progress = progressOf(h.stages);
            return (
              <li key={h.id}>
                <Link href={`/client/${h.id}`} className="block py-6 transition-colors duration-500 hover:text-gold-200">
                  <span className="font-serif text-2xl">{h.title}</span>
                  <span className="mt-2 block text-sm text-bone/65">
                    {[h.location, `${progress.done} of ${progress.total} stages done`].filter(Boolean).join(" · ")}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
