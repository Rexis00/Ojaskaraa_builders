"use client";

import { signOut } from "@/app/client/actions";
import { Icon } from "@/components/simple/Icon";
import { forgetThisPhone } from "@/components/simple/pushDevice";
import { buttonClass } from "@/components/simple/ui";

/** Signs out, and this phone stops getting notifications for the home. */
export function SignOutButton({ label }: { label: string }) {
  return (
    <form
      action={async () => {
        await forgetThisPhone("client");
        await signOut();
      }}
    >
      <button className={`${buttonClass("outline", true)} min-h-12 whitespace-nowrap px-3.5`}>
        <Icon name="logout" className="h-5 w-5" />
        <span>{label}</span>
      </button>
    </form>
  );
}
