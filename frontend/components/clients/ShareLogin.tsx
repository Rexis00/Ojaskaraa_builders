"use client";

import { useState } from "react";
import { whatsappHref } from "@/lib/phone";
import { quiet } from "./styles";

/** A new username and password, shown this one time, ready to send to the client. */
export function ShareLogin({ login, name, phone }: { login: { username: string; password: string }; name: string; phone?: string | null }) {
  const [copied, setCopied] = useState(false);
  const message = () =>
    `Namaste ${name}, you can now follow the work on your home here:\n${window.location.origin}/client\n\nUsername: ${login.username}\nPassword: ${login.password}\n\nPlease keep this private.\nOjaskaraa Builders`;

  return (
    <div className="rounded-md border border-gold-400/40 bg-gold-400/[0.07] p-4" role="status">
      <p className="text-sm font-semibold text-gold-200">Send this to {name} now. The password is not shown again.</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-bone/60">Username</dt>
        <dd className="select-all font-semibold">{login.username}</dd>
        <dt className="text-bone/60">Password</dt>
        <dd className="select-all font-semibold tracking-wide">{login.password}</dd>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={quiet} onClick={() => window.open(whatsappHref(phone, message()), "_blank", "noopener")}>
          Send on WhatsApp
        </button>
        <button
          type="button"
          className={quiet}
          onClick={async () => {
            await navigator.clipboard.writeText(message());
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy message"}
        </button>
      </div>
    </div>
  );
}
