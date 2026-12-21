"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createClientHome, type LoginDetails } from "@/app/admin/(protected)/clients/actions";
import { ShareLogin } from "./ShareLogin";
import { card, field, labelText, primary } from "./styles";

const suggest = (name: string) =>
  name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 30);

export function NewClientForm() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState<string | null>(null);
  const [made, setMade] = useState<{ login: LoginDetails; homeId: string } | null>(null);

  if (made) {
    return (
      <div className={`${card} max-w-2xl`}>
        <h2 className="text-lg font-semibold">{name}&rsquo;s page is ready</h2>
        <div className="mt-4">
          <ShareLogin login={made.login} name={name} phone={phone} />
        </div>
        <Link href={`/admin/clients/${made.homeId}`} className={`${primary} mt-5`}>
          Open the home and post the first update
        </Link>
      </div>
    );
  }

  return (
    <form
      className={`${card} grid max-w-2xl gap-4 sm:grid-cols-2`}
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
      <label className={labelText}>
        Client&rsquo;s name
        <input name="name" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </label>
      <label className={labelText}>
        WhatsApp number
        <input name="phone" type="tel" maxLength={40} value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
      </label>
      <label className={labelText}>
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
      </label>
      <label className={labelText}>
        Name of the home
        <input name="title" required maxLength={120} placeholder="Example: Sharma Residence" className={field} />
      </label>
      <label className={`${labelText} sm:col-span-2`}>
        Location
        <input name="location" maxLength={120} placeholder="Example: Baseni, Chitwan" className={field} />
      </label>
      <label className={labelText}>
        Work started
        <input name="startDate" type="date" className={field} />
      </label>
      <label className={labelText}>
        Expected to finish
        <input name="targetDate" type="date" className={field} />
      </label>
      {error && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button disabled={pending} className={primary}>
          {pending ? "Creating…" : "Create the client’s login"}
        </button>
        <p className="mt-3 text-xs text-bone/60">A password is made for you. Ten usual building stages are added, and you can change them.</p>
      </div>
    </form>
  );
}
