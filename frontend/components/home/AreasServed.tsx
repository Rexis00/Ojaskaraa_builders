import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const areas = [
  { name: "Bharatpur", note: "Main office" },
  { name: "Chitwan District", note: "Shardanagar, Shivaghat, Patihani, Baseni, Lankhu" },
  { name: "Kathmandu", note: "Branch office, Teku" },
  { name: "Kaski", note: "Lekhnath" },
  { name: "Nawalpur", note: "Devchuli" },
  { name: "Rupandehi", note: "Butwal" },
];

// Areas-served copy for local search ("construction company Chitwan",
// "civil engineer Kathmandu"). The FAQ lives on /faq.
export function AreasServed() {
  return (
    <section className="bg-ink-950 py-16 md:py-32">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        {/* Areas served: the copy stays in full for local search; shown as a compact list. */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Where We Build" title="Areas We Serve" size="md" />
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <p className="max-w-xl text-base leading-relaxed text-bone/65">
                Ojaskaraa Builders is based in Bharatpur, Chitwan with a branch office in Teku, Kathmandu, taking on
                construction, civil engineering and design projects across both cities and beyond.
              </p>
            </Reveal>
            <ul className="mt-8 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
              {areas.map((area, i) => (
                <li key={area.name} className="border-b border-bone/10">
                  <Reveal delay={i * 0.04} className="flex items-baseline justify-between gap-4 py-4">
                    <span className="font-serif text-xl text-bone">{area.name}</span>
                    <span className="text-right text-xs text-bone/65">{area.note}</span>
                  </Reveal>
                </li>
              ))}
            </ul>
            <Reveal delay={0.2}>
              <Link
                href="/faq"
                className="mt-8 inline-flex items-center gap-2 text-sm text-bone/65 transition-colors duration-300 hover:text-gold-200"
              >
                Have questions about building with us? Read our FAQ
                <span aria-hidden="true">→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
