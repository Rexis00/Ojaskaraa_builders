import { GoldLabel } from "@/components/ui/GoldLabel";
import { Button } from "@/components/ui/Button";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/ui/Reveal";
import { telHref } from "@/lib/phone";

export function FinalCta({
  title,
  body,
  phone,
}: {
  title: string | null;
  body: string | null;
  phone?: string | null;
}) {
  return (
    <section className="border-t border-bone/10 bg-ink-950 py-20 md:py-36">
      <div className="mx-auto max-w-[1200px] px-5 text-center md:px-10">
        <Reveal>
          <GoldLabel>Get In Touch</GoldLabel>
        </Reveal>
        <SplitText
          as="h2"
          text={title || "Begin Your Legacy"}
          className="mx-auto mt-6 block max-w-3xl font-serif text-4xl font-normal leading-[1.05] tracking-[-0.015em] text-bone sm:text-5xl md:text-6xl"
        />
        <Reveal delay={0.15}>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-bone/65">
            {body || "Tell us about your land, requirements and budget. Our team will help you take the first step."}
          </p>
        </Reveal>
        <Reveal delay={0.25} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button href="/contact" variant="solid">
            Start a Conversation
          </Button>
          {phone && (
            <Button href={telHref(phone)} variant="outline">
              Call Us
            </Button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
