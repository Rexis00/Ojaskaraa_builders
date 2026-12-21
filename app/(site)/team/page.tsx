import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { PageCta } from "@/components/PageCta";
import { Frame, FramedPhoto } from "@/components/ui/Frame";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMeta({
  title: "Our Team — Civil Engineers & Architects",
  description: "Meet the civil engineers, architects and builders behind Ojaskaraa Builders in Bharatpur, Chitwan and Kathmandu, Nepal.",
  path: "/team",
});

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
    <>
      <PageBody>
        <PageIntro label="The People Behind Ojaskaraa" title="Our Team" />

        <div className="mt-14 border-t border-bone/10 md:mt-20">
          {members.map((m, i) => (
            <Reveal key={m.id} delay={i * 0.08}>
              <article className={`grid grid-cols-[112px_1fr] items-center gap-x-5 gap-y-6 ${m.description ? "sm:items-start" : ""} border-b border-bone/10 py-8 sm:grid-cols-[200px_1fr] sm:gap-10 md:grid-cols-[280px_1fr] md:gap-14 md:py-12`}>
                <div className={`group ${m.description ? "sm:row-span-2" : ""}`}>
                  {m.image ? (
                    <FramedPhoto
                      src={m.image}
                      alt={`${m.name}, ${m.role} at Ojaskaraa Builders`}
                      ratio={0.82}
                      position="50% 25%"
                      mat="sm"
                      sizes="(max-width: 640px) 110px, (max-width: 768px) 200px, 280px"
                    />
                  ) : (
                    <Frame ratio={0.82} mat="sm">
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center font-serif text-3xl text-gold-200/70 sm:text-5xl md:text-6xl"
                      >
                        {initials(m.name)}
                      </span>
                    </Frame>
                  )}
                </div>
                <div className={m.description ? "sm:self-end" : ""}>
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
      </PageBody>
      <PageCta title="Meet us in person" body="Come and talk through your plans at our Bharatpur or Kathmandu office." />
    </>
  );
}
