"use client";

import { useState, useTransition } from "react";
import { resetPassword, setClientActive, type LoginDetails } from "@/app/admin/(protected)/clients/actions";
import { ShareLogin } from "./ShareLogin";
import { quiet } from "./styles";

export function ClientLoginCard({
  homeId,
  client,
  lastSeen,
}: {
  homeId: string;
  client: { id: string; name: string; username: string; phone: string | null; active: boolean };
  lastSeen: string | null;
}) {
  const [pending, start] = useTransition();
  const [login, setLogin] = useState<LoginDetails | null>(null);
  return (
    <div className="space-y-4">
      <p className="text-sm text-bone/75">
        Username <span className="font-semibold text-bone">{client.username}</span>
        <br />
        {client.active ? (lastSeen ? `Last opened ${lastSeen}` : "Has not signed in yet") : "Login is switched off"}
      </p>
      {login && <ShareLogin login={login} name={client.name} phone={client.phone} />}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          className={quiet}
          onClick={() => {
            if (window.confirm(`Make a new password for ${client.name}? The old one stops working.`)) {
              start(async () => setLogin(await resetPassword(client.id)));
            }
          }}
        >
          New password
        </button>
        <button type="button" disabled={pending} className={quiet} onClick={() => start(() => setClientActive(client.id, homeId, !client.active))}>
          {client.active ? "Switch login off" : "Switch login on"}
        </button>
      </div>
    </div>
  );
}
