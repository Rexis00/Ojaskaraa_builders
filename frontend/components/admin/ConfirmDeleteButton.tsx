"use client";

import { useTransition } from "react";
import { Icon } from "@/components/simple/Icon";
import { buttonClass } from "@/components/simple/ui";

/** A red "Delete" button that asks "Are you sure?" first. */
export function ConfirmDeleteButton({
  onDelete,
  label = "Delete",
  confirmText = "Delete this for good? You cannot get it back.",
  className = "",
}: {
  onDelete: () => Promise<void>;
  label?: string;
  confirmText?: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm(confirmText)) {
          startTransition(() => onDelete());
        }
      }}
      className={className || buttonClass("danger", true)}
    >
      {!className && <Icon name="trash" className="h-5 w-5" />}
      <span>{pending ? "Deleting…" : label}</span>
    </button>
  );
}
