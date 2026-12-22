import Link from "next/link";
import { redirect } from "next/navigation";
import { getStrings } from "@/components/clients/portal/lang";
import { PortalHeader } from "@/components/clients/portal/PortalHeader";
import { Icon } from "@/components/simple/Icon";
import { ProgressRing } from "@/components/simple/ui";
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
  const { lang, t } = await getStrings();

  return (
    <>
      <PortalHeader name={client.name} lang={lang} />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-plum-500">{t.hello(client.name)}</p>
        <h1 className="mt-1 text-3xl font-bold text-plum-900">{t.yourHomes}</h1>
        {homes.length === 0 && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-white p-5">
            <Icon name="home" className="mt-0.5 h-6 w-6 shrink-0 text-plum-500" />
            <p>{t.noHomes}</p>
          </div>
        )}
        <ul className="mt-6 grid gap-4">
          {homes.map((h) => {
            const progress = progressOf(h.stages);
            return (
              <li key={h.id}>
                <Link
                  href={`/client/${h.id}`}
                  className="flex items-center gap-4 rounded-2xl border-2 border-line bg-white p-4 shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)] transition-colors hover:border-plum-700 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:p-5"
                >
                  <ProgressRing percent={h.finished ? 100 : progress.bar} size={104} />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-xl font-bold leading-tight text-plum-900">{h.title}</span>
                    {h.location && <span className="mt-1 block text-plum-500">{h.location}</span>}
                    <span className="mt-1 block font-semibold text-emerald-700">{t.stepsShort(progress.done, progress.total)}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1.5 font-semibold text-plum-800 sm:flex">
                    {t.openHome}
                    <Icon name="arrow" className="h-5 w-5" />
                  </span>
                  <Icon name="arrow" className="h-6 w-6 shrink-0 text-plum-800 sm:hidden" />
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
