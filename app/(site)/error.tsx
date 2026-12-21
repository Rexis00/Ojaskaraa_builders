"use client";

import { PageBody, PageIntro } from "@/components/ui/PageIntro";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageBody>
      <PageIntro label="Something went wrong" title="This page didn’t load" text="Please try once more. If it keeps happening, call us and we will help you directly." />
      <button
        type="button"
        onClick={reset}
        className="mt-12 rounded-full bg-bone px-8 py-4 text-[13px] font-medium text-ink-950 transition-colors duration-500 hover:bg-gold-200"
      >
        Try Again
      </button>
    </PageBody>
  );
}
