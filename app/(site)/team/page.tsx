import type { Metadata } from "next";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { GoldLabel } from "@/components/ui/GoldLabel";
import { Reveal } from "@/components/ui/Reveal";
import { PageTitle } from "@/components/ui/PageTitle";

export const metadata: Metadata = {
  title: "Our Team — Civil Engineers & Architects",
  description: "Meet the civil engineers, architects and builders behind Ojaskaraa Builders in Bharatpur, Chitwan and Kathmandu, Nepal.",
  alternates: { canonical: "/team" },
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export default async function TeamPage() {
  const members = await prisma.teamMember.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="bg-ink-950 pt-28 pb-24 md:pt-32 md:pb-28">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <Reveal>
          <GoldLabel>The People Behind Ojaskaraa</GoldLabel>
        </Reveal>
        <Reveal delay={0.1}>
          <PageTitle text="Our Team" size="lg" />
        </Reveal>

        <div className="mt-14 border-t border-bone/10 md:mt-20">
          {members.map((m, i) => (
            <Reveal key={m.id} delay={i * 0.08}>
              <article className="grid grid-cols-[96px_1fr] items-center gap-x-5 gap-y-6 sm:items-start border-b border-bone/10 py-8 sm:grid-cols-[200px_1fr] sm:gap-10 md:grid-cols-[260px_1fr] md:gap-14 md:py-12">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-ink-900 sm:row-span-2">
                  {m.image ? (
                    <Image
                      src={m.image}
                      alt={`${m.name}, ${m.role} at Ojaskaraa Builders`}
                      fill
                      sizes="(max-width: 640px) 96px, (max-width: 768px) 200px, 260px"
                      className="object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-full items-center justify-center font-serif text-3xl text-gold-200/70 sm:text-5xl md:text-6xl"
                    >
                      {initials(m.name)}
                    </div>
                  )}
                </div>
                <div className="sm:self-end">
                  <h2 className="font-serif text-2xl leading-tight text-bone sm:text-3xl md:text-4xl">{m.name}</h2>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-gold-300/90">{m.role}</p>
                </div>
                {m.description && (
                  <p className="col-span-2 max-w-2xl text-base leading-relaxed text-bone/60 sm:col-span-1 sm:col-start-2 md:text-lg">
                    {m.description.trim()}
                  </p>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
