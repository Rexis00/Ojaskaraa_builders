import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { written } from "@/lib/photos";
import { PageCta } from "@/components/PageCta";
import { TestimonialCard, VideoTestimonial } from "@/components/TestimonialCard";
import { FramedPhoto } from "@/components/ui/Frame";
import { GoogleRatingBadge } from "@/components/ui/GoogleRatingBadge";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = pageMeta({
  title: "Client Testimonials",
  description: "What our clients say about building with Ojaskaraa Builders in Bharatpur and Kathmandu, Nepal.",
  path: "/testimonials",
});

export default async function TestimonialsPage() {
  const all = await prisma.testimonial.findMany({ where: { published: true }, orderBy: { order: "asc" } });

  const videos = all.filter((t) => t.kind === "video" && t.videoUrl);
  const reviews = all.filter((t) => t.kind !== "photo" && t.kind !== "video" && written(t.reviewText));
  const moments = all.filter((t) => t.kind === "photo" && t.thumbnail);

  return (
    <>
      <PageBody>
        <PageIntro label="In Their Words" title="Testimonials" />
        <Reveal delay={0.15} className="mt-8">
          <GoogleRatingBadge />
        </Reveal>

        {videos.length > 0 && (
          <div className={`mt-14 grid gap-12 md:mt-20 ${videos.length > 1 ? "md:grid-cols-2" : "max-w-[860px]"}`}>
            {videos.map((t, i) => (
              <Reveal key={t.id} delay={i * 0.08}>
                <VideoTestimonial t={t} />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-16 md:mt-28 md:columns-2 md:gap-16">
          {reviews.map((t, i) => (
            <Reveal key={t.id} delay={(i % 2) * 0.08} className="mb-14 break-inside-avoid md:mb-16">
              <TestimonialCard t={t} />
            </Reveal>
          ))}
        </div>

        {moments.length > 0 && (
          <section className="mt-16 md:mt-24">
            <h2 className="font-serif text-3xl text-bone md:text-4xl">Moments</h2>
            <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-8">
              {moments.map((m, i) => (
                <Reveal key={m.id} delay={(i % 4) * 0.06}>
                  <figure className="group">
                    <FramedPhoto src={m.thumbnail!} alt={m.customerName || "A moment with our clients"} ratio={1} mat="sm" sizes="(max-width: 768px) 45vw, 260px" />
                    {m.customerName && <figcaption className="mt-3 text-sm text-bone/70">{m.customerName}</figcaption>}
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </PageBody>
      <PageCta title="Build with us" body="Tell us about your land, your needs and your budget. We will help you take the first step." />
    </>
  );
}
