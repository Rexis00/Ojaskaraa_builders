import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const items = [
  { title: "Residential Building", body: "Modern homes for a better life." },
  { title: "Commercial Building", body: "Spaces for your business growth." },
  { title: "Architectural Design", body: "Creative designs that inspire." },
  { title: "Full Contract Construction", body: "We handle everything from start to finish." },
  { title: "Quality Work On Time", body: "Your trust, our responsibility." },
];

/** Services as a short list of rows; hovering a row nudges the title and reveals an arrow. */
export function WhyChooseUs() {
  return (
    <section className="bg-ink-950 py-16 md:py-32">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="What We Do" title="Our Services" size="md" />
          <Reveal delay={0.15} className="max-w-sm">
            <p className="text-sm leading-relaxed text-bone/50 md:text-base">
              Every project follows the same disciplined process — from first sketch to final handover — so quality
              never depends on luck.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 border-t border-bone/10 md:mt-16">
          {items.map((item, i) => (
            <li key={item.title} className="border-b border-bone/10">
              <Reveal delay={i * 0.05}>
                <Link href="/services" className="group flex items-center justify-between gap-6 py-6 md:py-7">
                  <span className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-10">
                    <span className="font-serif text-2xl text-bone transition-transform duration-700 ease-expo group-hover:translate-x-2 md:text-3xl">
                      {item.title}
                    </span>
                    <span className="text-sm text-bone/45">{item.body}</span>
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4 shrink-0 -translate-x-2 text-gold-300 opacity-0 transition-all duration-500 ease-expo group-hover:translate-x-0 group-hover:opacity-100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  >
                    <path d="M2 8h11M9 4l4 4-4 4" />
                  </svg>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
