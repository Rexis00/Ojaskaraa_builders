import { prisma } from "@/lib/prisma";
import { HeroVideoManager } from "@/components/admin/HeroVideoManager";
import { PageHeader } from "@/components/admin/AdminUI";
import { setHeroVideo, resetHeroVideo } from "./actions";

export default async function HeroAdminPage() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });

  return (
    <div>
      <PageHeader
        icon="video"
        title="Introduction Video"
        intro="The video that plays behind the first screen of your homepage."
      />
      <HeroVideoManager currentUrl={settings?.heroVideoUrl ?? null} onSet={setHeroVideo} onReset={resetHeroVideo} />
    </div>
  );
}
