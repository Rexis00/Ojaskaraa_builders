"use client";

import { useState } from "react";
import { Icon } from "@/components/simple/Icon";
import { Button } from "@/components/simple/ui";
import { whatsappHref } from "@/lib/phone";

/** A new username and password, shown this one time, ready to send to the client. */
export function ShareLogin({ login, name, phone }: { login: { username: string; password: string }; name: string; phone?: string | null }) {
  const [copied, setCopied] = useState(false);
  const message = () =>
    `Namaste ${name}, you can now follow the work on your home here:\n${window.location.origin}/client\n\nUsername: ${login.username}\nPassword: ${login.password}\n\nPlease keep this private.\nOjaskaraa Builders`;

  return (
    <div className="rounded-2xl border-2 border-gold-300 bg-gold-100/60 p-5" role="status">
      <p className="flex items-start gap-2.5 text-base font-semibold text-plum-900">
        <Icon name="key" className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
        <span>Send this to {name} now. The password is shown only this one time.</span>
      </p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white px-4 py-3">
          <dt className="text-sm font-medium text-plum-500">Username</dt>
          <dd className="select-all break-all text-xl font-bold text-plum-900">{login.username}</dd>
        </div>
        <div className="rounded-xl bg-white px-4 py-3">
          <dt className="text-sm font-medium text-plum-500">Password</dt>
          <dd className="select-all break-all font-mono text-xl font-bold tracking-wider text-plum-900">{login.password}</dd>
        </div>
      </dl>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Button type="button" kind="whatsapp" icon="send" onClick={() => window.open(whatsappHref(phone, message()), "_blank", "noopener")}>
          Send on WhatsApp
        </Button>
        <Button
          type="button"
          kind="outline"
          icon={copied ? "check" : "paper"}
          onClick={async () => {
            await navigator.clipboard.writeText(message());
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy message"}
        </Button>
      </div>
    </div>
  );
}
