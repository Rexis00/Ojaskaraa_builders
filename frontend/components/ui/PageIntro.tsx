import { GoldLabel } from "./GoldLabel";
import { PageTitle } from "./PageTitle";
import { Reveal } from "./Reveal";

/** The opening of every inner page: small label, large serif title, one short line. */
export function PageIntro({
  label,
  title,
  text,
  size = "lg",
}: {
  label: React.ReactNode;
  title: string;
  text?: string;
  size?: "md" | "lg";
}) {
  return (
    <header>
      <Reveal>
        <GoldLabel>{label}</GoldLabel>
      </Reveal>
      <Reveal delay={0.1}>
        <PageTitle text={title} size={size} />
      </Reveal>
      {text && (
        <Reveal delay={0.15}>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-bone/65 sm:text-lg">{text}</p>
        </Reveal>
      )}
    </header>
  );
}

/** Shared page width, gutters and top spacing. */
export function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-ink-950 pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">{children}</div>
    </div>
  );
}
