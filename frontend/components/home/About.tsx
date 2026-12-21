import { GoldLabel } from "@/components/ui/GoldLabel";
import { SplitText } from "@/components/motion/SplitText";
import { ScrollText } from "@/components/motion/ScrollText";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/ui/Reveal";

export function About({
  title,
  body,
  projectsCompleted,
  yearsInBusiness,
}: {
  title?: string | null;
  body?: string | null;
  projectsCompleted: number;
  yearsInBusiness: number;
}) {
  if (!title && !body) return null;

  const stats = [
    { value: <Counter to={yearsInBusiness} suffix="+" />, label: "Years of experience" },
    { value: <Counter to={projectsCompleted} suffix="+" />, label: "Projects delivered" },
    { value: "5.0", label: "Client rating" },
  ];

  return (
    <section className="bg-ink-950 py-16 md:py-32">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <Reveal>
          <GoldLabel>Who We Are</GoldLabel>
        </Reveal>
        {title && (
          <SplitText
            as="h2"
            text={title}
            className="mt-6 block max-w-4xl font-serif text-4xl font-normal leading-[1.05] tracking-[-0.015em] text-bone sm:text-5xl md:text-6xl"
          />
        )}
        {body && (
          <ScrollText
            text={body}
            className="mt-8 max-w-3xl text-lg font-light md:mt-10 leading-[1.6] text-bone md:text-2xl md:leading-[1.55]"
          />
        )}

        <div className="mt-12 grid grid-cols-3 gap-4 border-t border-bone/10 pt-8 md:mt-20 md:gap-8">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.1}>
              <p className="font-serif text-3xl leading-none text-bone sm:text-4xl md:text-5xl">{s.value}</p>
              <p className="mt-3 text-xs leading-snug text-bone/65 md:text-sm">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
