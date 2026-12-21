import type { Metadata } from "next";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { getSocialEmbed } from "@/lib/socialEmbed";
import { SocialEmbedFrame } from "@/components/SocialEmbedFrame";
import { SocialIcon, SocialIconRow, type SocialPlatformKey } from "@/components/SocialIcons";
import { Frame, PHOTO_GRADE } from "@/components/ui/Frame";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMeta({
  title: "Social Feed",
  description: "Photos and reels from Ojaskaraa Builders' Instagram and Facebook — real moments from our job sites and finished projects.",
  path: "/social",
});

const platforms: Record<string, { name: string; icon: SocialPlatformKey }> = {
  INSTAGRAM: { name: "Instagram", icon: "instagram" },
  FACEBOOK: { name: "Facebook", icon: "facebook" },
  TIKTOK: { name: "TikTok", icon: "tiktok" },
};

function handleFromUrl(url?: string | null) {
  const match = url?.replace(/\/+$/, "").match(/([^/]+)$/);
  return match ? `@${match[1].replace(/^@/, "")}` : null;
}

export default async function SocialPage() {
  const [posts, settings] = await Promise.all([
    prisma.socialPost.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
    prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  return (
    <PageBody>
      <PageIntro
        label={handleFromUrl(settings?.instagramUrl) || "@ojaskaraa_builders"}
        title="Follow the work"
        text="Real moments from our job sites and finished projects, on Instagram, Facebook and TikTok."
      />
      <Reveal delay={0.2} className="mt-8">
        <SocialIconRow
          instagramUrl={settings?.instagramUrl}
          facebookUrl={settings?.facebookUrl}
          tiktokUrl={settings?.tiktokUrl}
          whatsappUrl={settings?.whatsappUrl}
        />
      </Reveal>

      <div className="mt-14 grid gap-14 sm:grid-cols-2 md:mt-24 md:gap-10 lg:grid-cols-3">
        {posts.map((p, i) => {
          const platform = platforms[p.platform];
          const name = platform?.name ?? p.platform;
          const embed = getSocialEmbed(p.platform, p.embedUrl);
          const still = p.embedUrl && (
            <a href={p.embedUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name} in a new tab`} className="group block outline-none">
              <Frame ratio={4 / 5}>
                {p.thumbnail && <Image src={p.thumbnail} alt="" fill sizes="(max-width: 640px) 92vw, 360px" className={PHOTO_GRADE} />}
              </Frame>
            </a>
          );
          return (
            <Reveal key={p.id} delay={i * 0.08}>
              {embed ? (
                <Frame>
                  <SocialEmbedFrame src={embed.src} aspect={embed.aspect} fallback={still} />
                </Frame>
              ) : (
                still
              )}
              <div className="mt-5 flex items-start gap-3">
                <span className="mt-0.5 text-gold-200">{platform && <SocialIcon platform={platform.icon} size={20} />}</span>
                <div className="min-w-0">
                  {p.embedUrl && (
                    <a href={p.embedUrl} target="_blank" rel="noopener noreferrer" className="font-serif text-2xl leading-tight text-bone transition-colors duration-500 hover:text-gold-200">
                      {name}
                    </a>
                  )}
                  {/* Captions are commonly Nepali mixed with English. */}
                  {p.caption && (
                    <p lang="ne" className="mt-2 text-[15px] leading-relaxed text-bone/65">
                      {p.caption}
                    </p>
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </PageBody>
  );
}
