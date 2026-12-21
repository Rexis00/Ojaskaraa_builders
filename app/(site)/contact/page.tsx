import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { telHref } from "@/lib/phone";
import { ContactForm } from "@/components/ContactForm";
import { SocialIconRow } from "@/components/SocialIcons";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMeta({
  title: "Contact Us — Bharatpur & Kathmandu Offices",
  description:
    "Get in touch with Ojaskaraa Builders, construction and civil engineering company — offices in Bharatpur, Chitwan and Teku, Kathmandu, Nepal. Call, WhatsApp or send us your project details.",
  path: "/contact",
});

const link = "block w-fit py-1.5 text-2xl font-light tabular-nums tracking-wide text-bone transition-colors duration-500 hover:text-gold-200 md:text-3xl";

export default async function ContactPage() {
  const s = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  const phones = [s?.phone, s?.phoneSecondary].filter((p): p is string => Boolean(p));
  const offices = [
    { name: s?.locationPrimaryName, label: s?.locationPrimaryLabel },
    { name: s?.locationSecondaryName, label: s?.locationSecondaryLabel },
  ].filter((o) => o.name);

  return (
    <PageBody>
      <PageIntro label="Begin a Project" title="Contact" text="Tell us about your land, your needs and your budget. We serve clients across Nepal." />

      <div className="mt-14 grid gap-16 md:mt-24 md:grid-cols-2 md:gap-20">
        <Reveal delay={0.1} className="flex flex-col gap-10">
          {phones.length > 0 && (
            <Block title="Call us">
              {phones.map((p) => (
                <a key={p} href={telHref(p)} className={link}>
                  {p}
                </a>
              ))}
            </Block>
          )}
          {s?.email && (
            <Block title="Email">
              <a href={`mailto:${s.email}`} className="block w-fit break-all py-1.5 text-lg text-bone transition-colors duration-500 hover:text-gold-200">
                {s.email}
              </a>
            </Block>
          )}
          <Block title="Visit">
            {offices.map((o) => (
              <p key={o.name} className="mt-1.5 text-lg text-bone/85">
                {o.name}
                {o.label && <span className="text-bone/65"> · {o.label}</span>}
              </p>
            ))}
          </Block>
          <Block title="Follow">
            <div className="mt-3">
              <SocialIconRow instagramUrl={s?.instagramUrl} facebookUrl={s?.facebookUrl} tiktokUrl={s?.tiktokUrl} whatsappUrl={s?.whatsappUrl} />
            </div>
          </Block>
        </Reveal>

        <Reveal delay={0.2}>
          <ContactForm phone={s?.phone} />
        </Reveal>
      </div>
    </PageBody>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-1.5 text-sm text-gold-200/90">{title}</h2>
      {children}
    </div>
  );
}
