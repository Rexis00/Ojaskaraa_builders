"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createClientHome, type LoginDetails } from "@/app/admin/(protected)/clients/actions";
import { Icon } from "@/components/simple/Icon";
import { Button, Notice, buttonClass } from "@/components/simple/ui";
import { ShareLogin } from "./ShareLogin";
import { card, field, hint, label } from "./styles";

const suggest = (name: string) =>
  name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 30);

function Step({ n, title, note, children }: { n: number; title: string; note?: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title} className="grid gap-4 border-t border-line pt-6 first:border-t-0 first:pt-0 sm:grid-cols-2">
      <div className="flex items-center gap-3 sm:col-span-2">
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum-800 text-base font-bold text-white">
          {n}
        </span>
        <div>
          <h2 className="text-xl font-bold text-plum-900">{title}</h2>
          {note && <p className="text-base text-plum-500">{note}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function NewClientForm() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState<string | null>(null);
  const [made, setMade] = useState<{ login: LoginDetails; homeId: string } | null>(null);

  if (made) {
    return (
      <div className={`${card} grid max-w-2xl gap-5`}>
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Icon name="check" className="h-8 w-8" />
          </span>
          <div>
            <h2 className="text-2xl font-bold text-plum-900">{name}&rsquo;s page is ready</h2>
            <p className="text-base text-plum-500">Two last things: send the login, then post the first photos.</p>
          </div>
        </div>
        <ShareLogin login={made.login} name={name} phone={phone} />
        <Link href={`/admin/clients/${made.homeId}`} className={`${buttonClass("primary")} w-full`}>
          <Icon name="arrow" className="h-6 w-6" />
          <span>Open the home and post the first update</span>
        </Link>
      </div>
    );
  }

  return (
    <form
      className={`${card} grid max-w-2xl gap-7`}
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          setError(null);
          const result = await createClientHome(form);
          if (result.ok) setMade(result);
          else setError(result.error);
        });
      }}
    >
      <Step n={1} title="The client">
        <label className={label}>
          Client&rsquo;s name
          <input name="name" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="Example: Ram Sharma" className={field} />
        </label>
        <label className={label}>
          WhatsApp number
          <input name="phone" type="tel" inputMode="tel" maxLength={40} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98XXXXXXXX" className={field} />
        </label>
      </Step>

      <Step n={2} title="The home">
        <label className={`${label} sm:col-span-2`}>
          Name of the home
          <input name="title" required maxLength={120} placeholder="Example: Sharma Residence" className={field} />
        </label>
        <label className={`${label} sm:col-span-2`}>
          Location
          <input name="location" maxLength={120} placeholder="Example: Baseni, Chitwan" className={field} />
        </label>
        <label className={label}>
          Work started
          <input name="startDate" type="date" className={field} />
        </label>
        <label className={label}>
          Expected to finish
          <input name="targetDate" type="date" className={field} />
        </label>
      </Step>

      <Step n={3} title="Their login" note="We make the password for you. You send it on WhatsApp in the next step.">
        <label className={`${label} sm:col-span-2`}>
          Username they will sign in with
          <input
            name="username"
            required
            maxLength={40}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            value={username ?? suggest(name)}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            className={field}
          />
          <span className={`${hint} block font-normal`}>Small letters and numbers, no spaces. We fill it in from the name.</span>
        </label>
      </Step>

      {error && (
        <Notice tone="red">
          <p>{error}</p>
        </Notice>
      )}
      <div className="grid gap-3">
        <Button kind="gold" icon="check" disabled={pending} className="w-full">
          {pending ? "Creating…" : "Create the client and their login"}
        </Button>
        <p className={`${hint} text-center`}>Ten usual building stages are added. You can change them later.</p>
      </div>
    </form>
  );
}
