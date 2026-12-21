import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export type MediaFeatureData = {
  id: string;
  title: string;
  outlet: string;
  type: string;
  url: string;
  thumbnail: string | null;
};

const typeLabel: Record<string, string> = {
  article: "Article",
  podcast: "Podcast",
  interview: "Interview",
  tv: "TV Feature",
};

export function MediaCoverage({ features }: { features: MediaFeatureData[] }) {
  if (features.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-ink-950 py-28 md:py-40">
      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <SectionHeading
            eyebrow="As Seen In"
            index="04"
            title="Media Coverage"
            align="center"
            className="mx-auto items-center text-center"
          />
        </Reveal>

        <div className={`mt-16 grid grid-cols-1 gap-8 ${features.length === 1 ? "mx-auto max-w-xl" : features.length === 2 ? "mx-auto max-w-4xl sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {features.map((f, i) => (
            <Reveal key={f.id} delay={i * 0.08}>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block overflow-hidden rounded-sm border border-gold-700/20 bg-ink-900/40"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-ink-900">
                  {f.thumbnail ? (
                    <Image
                      src={f.thumbnail}
                      alt={f.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-ink-800 text-xs text-bone/30">[FILL]</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-gold-500/30 bg-ink-950/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-gold-300 backdrop-blur-sm">
                    {typeLabel[f.type] ?? f.type}
                  </span>
                </div>
                <div className="p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold-300">{f.outlet}</p>
                  <h3 className="mt-3 font-serif text-2xl leading-snug text-bone transition-colors group-hover:text-gold-100">
                    {f.title}
                  </h3>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
