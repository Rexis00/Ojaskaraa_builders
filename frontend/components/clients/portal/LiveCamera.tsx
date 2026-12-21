"use client";

import { useState } from "react";
import { PlayMark } from "@/components/PhotoGallery";
import { Frame } from "@/components/ui/Frame";

/** A live view that plays on the page. It only connects when asked, to save the family's data. */
export function LiveCamera({ name, url }: { name: string; url: string }) {
  const [on, setOn] = useState(false);
  return (
    <div>
      <Frame ratio={16 / 9}>
        {on ? (
          <iframe
            src={url}
            title={`Live view: ${name}`}
            allow="autoplay; fullscreen; picture-in-picture"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button type="button" onClick={() => setOn(true)} aria-label={`Watch ${name} live`} className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink-900">
            <PlayMark />
            <span className="text-sm text-bone/75">Watch live</span>
          </button>
        )}
      </Frame>
      {on && (
        <button type="button" onClick={() => setOn(false)} className="mt-2 min-h-11 text-sm text-bone/70 hover:text-gold-200">
          Stop watching
        </button>
      )}
    </div>
  );
}
