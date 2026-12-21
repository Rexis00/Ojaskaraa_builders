import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";

export type FeaturedProject = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  location: string | null;
  featuredImage: string | null;
};

/** Three recent projects, each linking to its own page; photos ease in and zoom gently on hover. */
export function FeaturedProjects({ projects }: { projects: FeaturedProject[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="bg-ink-950 py-16 md:py-32">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="Selected Work" title="Recent Projects" size="md" />
          <Reveal delay={0.15}>
            <Button href="/projects" variant="text">
              All Projects
            </Button>
          </Reveal>
        </div>

        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-10 sm:overflow-visible sm:px-0 md:mt-16 lg:grid-cols-3 lg:gap-8 [&::-webkit-scrollbar]:hidden">
          {projects.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.1} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <Link href={`/projects/${p.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-ink-900">
                  {p.featuredImage && (
                    <Image
                      src={p.featuredImage}
                      alt={p.title}
                      fill
                      sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-[1.4s] ease-expo group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="mt-5 text-xs text-bone/45">
                  {p.category}
                  {p.location && ` · ${p.location}`}
                </p>
                <h3 className="mt-2 font-serif text-xl text-bone sm:text-2xl transition-colors duration-500 group-hover:text-gold-200">
                  {p.title}
                </h3>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
