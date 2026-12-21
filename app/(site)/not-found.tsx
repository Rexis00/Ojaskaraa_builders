import { Button } from "@/components/ui/Button";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";

export default function NotFound() {
  return (
    <PageBody>
      <PageIntro label="Page not found" title="Nothing built here yet" text="This page has moved or never existed. Our projects are a good place to pick up again." />
      <div className="mt-12 flex flex-wrap gap-4">
        <Button href="/projects" variant="solid">
          See Our Projects
        </Button>
        <Button href="/">Go Home</Button>
      </div>
    </PageBody>
  );
}
