import Link from "next/link";
import { primary } from "@/components/clients/styles";
import { formatDay, progressOf } from "@/lib/homes";
import { prisma } from "@/lib/prisma";

const DAY = 86_400_000;

function lastUpdate(date: Date | undefined) {
  if (!date) return { text: "No updates yet", late: true };
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / DAY));
  return { text: days === 0 ? "Updated today" : days === 1 ? "Updated yesterday" : `Updated ${days} days ago`, late: days > 7 };
}

export default async function ClientsPage() {
  const homes = await prisma.home.findMany({
    orderBy: [{ finished: "asc" }, { createdAt: "desc" }],
    include: {
      client: { select: { name: true, active: true } },
      stages: { orderBy: { order: "asc" } },
      updates: { where: { published: true }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 1, select: { date: true } },
      _count: { select: { messages: { where: { from: "client", readAt: null } } } },
    },
  });

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-gold-metal">Client Homes</h1>
          <p className="mt-1 text-sm text-bone/60">Every home you are building, and how far along it is.</p>
        </div>
        <Link href="/admin/clients/new" className={primary}>
          Add a client
        </Link>
      </div>

      {homes.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-white/15 p-8 text-center text-sm text-bone/65">
          No clients yet. Add one and they get their own login to follow their home.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {homes.map((home) => {
            const progress = progressOf(home.stages);
            const last = lastUpdate(home.updates[0]?.date);
            return (
              <li key={home.id}>
                <Link
                  href={`/admin/clients/${home.id}`}
                  className="grid gap-x-6 gap-y-3 px-1 py-5 transition-colors hover:bg-white/[0.03] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center sm:px-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{home.title}</p>
                    <p className="mt-0.5 truncate text-sm text-bone/60">
                      {home.client.name}
                      {!home.client.active && " · login off"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gold-400" style={{ width: `${progress.bar}%` }} />
                    </div>
                    <p className="mt-2 truncate text-xs text-bone/65">
                      {progress.done} of {progress.total} stages
                      {progress.now && ` · ${progress.now}`}
                    </p>
                  </div>
                  <div className="text-xs sm:text-right">
                    <p className={last.late && !home.finished ? "text-amber-300" : "text-bone/65"}>
                      {home.finished ? "Handed over" : last.text}
                    </p>
                    {home._count.messages > 0 ? (
                      <p className="mt-1 font-semibold text-gold-300">
                        {home._count.messages} new {home._count.messages === 1 ? "message" : "messages"}
                      </p>
                    ) : (
                      home.targetDate && !home.finished && <p className="mt-1 text-bone/50">Due {formatDay(home.targetDate)}</p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
