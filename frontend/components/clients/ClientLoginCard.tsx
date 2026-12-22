"use client";

import { useState, useTransition } from "react";
import { resetPassword, setClientActive, type LoginDetails } from "@/app/admin/(protected)/clients/actions";
import { Badge, Button } from "@/components/simple/ui";
import { ShareLogin } from "./ShareLogin";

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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3.5">
        <p className="text-base text-plum-700">
          Username <span className="block text-xl font-bold text-plum-900">{client.username}</span>
        </p>
        {!client.active ? (
          <Badge tone="red" icon="lock">
            Login is off
          </Badge>
        ) : lastSeen ? (
          <Badge tone="green" icon="check">
            Last opened {lastSeen}
          </Badge>
        ) : (
          <Badge tone="amber" icon="alert">
            Has not signed in yet
          </Badge>
        )}
      </div>
      {login && <ShareLogin login={login} name={client.name} phone={client.phone} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          kind="outline"
          icon="key"
          disabled={pending}
          onClick={() => {
            if (window.confirm(`Make a new password for ${client.name}? The old one stops working.`)) {
              start(async () => setLogin(await resetPassword(client.id)));
            }
          }}
        >
          New password
        </Button>
        <Button
          type="button"
          kind={client.active ? "danger" : "green"}
          icon="lock"
          disabled={pending}
          onClick={() => start(() => setClientActive(client.id, homeId, !client.active))}
        >
          {client.active ? "Switch login off" : "Switch login on"}
        </Button>
      </div>
      <p className="text-sm text-plum-500">Forgot their password? Press New password and send the new one on WhatsApp.</p>
    </div>
  );
}
