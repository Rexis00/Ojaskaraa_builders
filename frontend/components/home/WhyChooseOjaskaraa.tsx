import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const points = [
  {
    title: "One Company, Complete Solution",
    body: "From design to handover, one accountable team manages your entire project — no juggling separate contractors.",
  },
  {
    title: "Transparent Costing",
    body: "Clear, itemized estimates before we begin building. No hidden costs, no surprises at the end.",
  },
  {
    title: "Professional Supervision",
    body: "Qualified engineers and site supervisors on every project, every day — not just at milestones.",
  },
  {
    title: "Quality Materials",
    body: "We use certified, tested materials chosen for durability, not just the lowest price.",
  },
  {
    title: "Modern Design",
    body: "Contemporary architecture and interiors that stay beautiful and functional for decades.",
  },
  {
    title: "Timely Execution",
    body: "Realistic timelines, tracked and communicated, so your project keeps moving on schedule.",
  },
  {
    title: "After-Sales Support",
    body: "Our relationship doesn't end at handover — we stand behind our work long after you move in.",
  },
  {
    title: "Skilled & Experienced Team",
    body: "13+ years of hands-on experience — qualified engineers, architects and craftsmen behind every build.",
  },
];

// Bento layout: a couple of feature tiles span two columns so the grid reads
// as composed, not as eight identical boxes.
const spans = ["lg:col-span-2", "", "", "", "", "", "lg:col-span-2", ""];

export function WhyChooseOjaskaraa() {
  return (
    <section className="relative overflow-hidden bg-ink-900 py-28 md:py-40">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{ background: "radial-gradient(circle at 15% 20%, rgba(234,190,58,0.5) 0%, transparent 35%), radial-gradient(circle at 85% 80%, #166049 0%, transparent 40%)" }}
      />
      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeading eyebrow="The Ojaskaraa Promise" index="05" title="Why Choose Ojaskaraa" />

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:mt-20">
          {points.map((p, i) => (
            <Reveal key={p.title} delay={(i % 4) * 0.08} className={spans[i]}>
              <div className="group flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-2xl border border-gold-700/20 bg-ink-950/60 p-7 backdrop-blur-sm transition-transform duration-700 ease-expo hover:-translate-y-1 md:p-9">
                <div className="flex items-start justify-between">
                  <span className="font-serif text-6xl leading-none text-outline transition-colors duration-700 group-hover:text-gold-400/20 md:text-7xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-2 h-2.5 w-2.5 rotate-45 border border-gold-400 transition-all duration-700 ease-expo group-hover:rotate-[225deg] group-hover:bg-gold-400" />
                </div>
                <div className="mt-10">
                  <h3 className={`font-serif leading-tight text-bone ${spans[i] ? "text-3xl md:text-4xl" : "text-2xl"}`}>{p.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-bone/50 transition-colors duration-500 group-hover:text-bone/75">
                    {p.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
