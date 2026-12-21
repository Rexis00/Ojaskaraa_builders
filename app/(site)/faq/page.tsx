import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { GoldLabel } from "@/components/ui/GoldLabel";
import { Reveal } from "@/components/ui/Reveal";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { FaqList } from "@/components/FaqList";

export const metadata: Metadata = pageMeta({
  title: "FAQ — House Construction in Chitwan & Kathmandu",
  description:
    "Answers to common questions about building with Ojaskaraa Builders: areas we serve, construction costs in Nepal, timelines, naksa approval, and residential, commercial and interior design services.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="bg-ink-950 pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <GoldLabel>Questions</GoldLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <PageTitle text="Frequently Asked Questions" size="md" />
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-8 max-w-sm text-base leading-relaxed text-bone/65">
                Can&apos;t find what you&apos;re looking for? Call or WhatsApp our Bharatpur or Kathmandu office, or send
                us your project details.
              </p>
              <div className="mt-8">
                <Button href="/contact" variant="solid">
                  Contact Us
                </Button>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.15}>
              <FaqList />
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
