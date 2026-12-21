import { prisma } from "@/lib/prisma";
import { Hero } from "@/components/home/Hero";
import { DisciplinesMarquee } from "@/components/home/DisciplinesMarquee";
import { About } from "@/components/home/About";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { toGalleryProjects } from "@/components/home/galleryPhotos";
import { AreasServed } from "@/components/home/AreasServed";
import { FinalCta } from "@/components/home/FinalCta";

// The homepage is deliberately short: the keyword H1, a brief intro, the
// services (internal links + keywords), a gallery of every project (internal
// links to project pages), the areas-served copy and one call to action.
// The FAQ (with its FAQPage structured data) lives on /faq; testimonials and
// media coverage live on their own pages.
export default async function HomePage() {
  const [projects, settings] = await Promise.all([
    prisma.project.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        location: true,
        featuredImage: true,
        images: { where: { mediaType: "image" }, orderBy: { order: "asc" }, select: { url: true } },
      },
    }),
    prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  const heroImage = projects[0]?.featuredImage ?? "";

  return (
    <>
      <Hero heroImage={heroImage} heroVideoUrl={settings?.heroVideoUrl} />
      <DisciplinesMarquee />
      <About
        title={settings?.introTitle}
        body={settings?.introBody}
        yearsInBusiness={13}
        projectsCompleted={200}
      />
      <WhyChooseUs />
      <FeaturedProjects projects={toGalleryProjects(projects)} />
      <AreasServed />
      <FinalCta title={settings?.finalCtaTitle ?? null} body={settings?.finalCtaBody ?? null} phone={settings?.phone} />
    </>
  );
}
