"use client";

import { useTransition } from "react";
import { Icon } from "@/components/simple/Icon";

const btn =
  "flex h-11 w-11 items-center justify-center rounded-xl border-2 border-line bg-white text-plum-800 transition-colors hover:border-plum-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500";

/** Two big arrow buttons to move an item earlier or later on the website. */
export function ReorderButtons({
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
}: {
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => Promise<void>;
  onMoveDown: () => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-1.5" role="group" aria-label="Change the order">
      <button
        type="button"
        disabled={pending || !canMoveUp}
        onClick={() => startTransition(() => onMoveUp())}
        className={btn}
        title="Move up (show earlier)"
        aria-label="Move up"
      >
        <Icon name="arrow" className="h-5 w-5 -rotate-90" />
      </button>
      <button
        type="button"
        disabled={pending || !canMoveDown}
        onClick={() => startTransition(() => onMoveDown())}
        className={btn}
        title="Move down (show later)"
        aria-label="Move down"
      >
        <Icon name="arrow" className="h-5 w-5 rotate-90" />
      </button>
    </div>
  );
}
