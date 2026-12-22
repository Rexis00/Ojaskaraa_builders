"use client";

import { useState } from "react";
import { Icon } from "@/components/simple/Icon";
import { buttonClass } from "@/components/simple/ui";
import { Frame } from "@/components/ui/Frame";
import { STRINGS, type Lang } from "./strings";

/** A live view that plays on the page. It only connects when asked, to save the family's data. */
export function LiveCamera({ name, url, lang }: { name: string; url: string; lang: Lang }) {
  const t = STRINGS[lang];
  const [on, setOn] = useState(false);
  return (
    <div>
      <Frame ratio={16 / 9}>
        {on ? (
          <iframe
            src={url}
            title={t.liveTitle(name)}
            allow="autoplay; fullscreen; picture-in-picture"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setOn(true)}
            aria-label={t.watchNamed(name)}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-plum-900 text-white outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold-400"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-400 text-plum-900 shadow-lg transition-transform group-hover:scale-110 sm:h-20 sm:w-20">
              <svg viewBox="0 0 16 16" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
                <path d="M4.5 2.5 13 8l-8.5 5.5Z" />
              </svg>
            </span>
            <span className="flex items-center gap-2 text-lg font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden="true" />
              {t.tapToWatch}
            </span>
          </button>
        )}
      </Frame>
      {on && (
        <button type="button" onClick={() => setOn(false)} className={`${buttonClass("outline", true)} mt-3`}>
          <Icon name="circle" className="h-5 w-5" />
          <span>{t.stopWatching}</span>
        </button>
      )}
    </div>
  );
}
