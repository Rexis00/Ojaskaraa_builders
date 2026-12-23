"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { createAdminLogin, removeAdminLogin, resetAdminPassword, type AdminLogin } from "@/app/admin/(protected)/logins/actions";
import { Icon } from "@/components/simple/Icon";
import { Badge, Button, Card, CardTitle, Notice, field, hint, label } from "@/components/simple/ui";
import { whatsappHref } from "@/lib/phone";

type Login = { id: string; name: string; email: string; role: string; createdAt: string };

/** The main account's list of admin logins: add one for the business owner, give a new password, or remove it. */
export function LoginsManager({ logins, myId }: { logins: Login[]; myId: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState<{ login: AdminLogin; name: string } | null>(null);

  return (
    <div className="grid gap-6">
      {shown && <ShareAdminLogin login={shown.login} name={shown.name} onClose={() => setShown(null)} />}

      <Card>
        <CardTitle icon="user" title="Admin logins" note="People who can sign in to this admin." />
        <ul className="grid gap-3">
          {logins.map((l) => {
            const main = l.role === "main";
            return (
              <li key={l.id} className="rounded-xl border-2 border-line p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-all text-lg font-semibold text-plum-900">{l.name || (l.id === myId ? "You" : l.email)}</p>
                    {(l.name || l.id === myId) && <p className="break-all text-base text-plum-500">{l.email}</p>}
                  </div>
                  {main ? (
                    <Badge tone="plum" icon="key">
                      Main account{l.id === myId ? " (you)" : ""}
                    </Badge>
                  ) : (
                    <Badge tone="blue" icon="user">
                      Business owner · admin
                    </Badge>
                  )}
                </div>
                {!main && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Button
                      type="button"
                      kind="outline"
                      icon="key"
                      small
                      disabled={pending}
                      onClick={() => {
                        if (!window.confirm(`Make a new password for ${l.name}? The old one stops working on every phone.`)) return;
                        start(async () => {
                          const r = await resetAdminPassword(l.id);
                          if (r.ok) setShown({ login: r.login, name: l.name });
                          else setError(r.error);
                        });
                      }}
                    >
                      New password
                    </Button>
                    <Button
                      type="button"
                      kind="danger"
                      icon="trash"
                      small
                      disabled={pending}
                      onClick={() => {
                        if (!window.confirm(`Remove ${l.name}'s login for good? They can no longer sign in. Their past requests stay.`)) return;
                        start(async () => {
                          const r = await removeAdminLogin(l.id);
                          if (!r.ok) setError(r.error ?? "Could not remove it.");
                          router.refresh();
                        });
                      }}
                    >
                      Remove login
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card id="add-login">
        <CardTitle icon="plus" title="Add a login for the business owner" note="They can use the whole admin and add client logins, and send requests to you." />
        <form
          ref={form}
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            const data = new FormData(form.current!);
            const name = String(data.get("name") ?? "").trim();
            start(async () => {
              const r = await createAdminLogin(data);
              if (!r.ok) return setError(r.error);
              form.current?.reset();
              setShown({ login: r.login, name });
              router.refresh();
            });
          }}
        >
          <label className={label}>
            Their name
            <input name="name" required maxLength={80} placeholder="Example: Ram Bahadur" className={field} />
          </label>
          <label className={label}>
            Their email
            <input name="email" type="email" required maxLength={120} placeholder="name@gmail.com" className={field} />
            <span className={hint}>They sign in with this email.</span>
          </label>
          {error && (
            <div className="sm:col-span-2">
              <Notice tone="red">{error}</Notice>
            </div>
          )}
          <div className="sm:col-span-2">
            <Button type="submit" icon="plus" disabled={pending}>
              {pending ? "Making the login…" : "Make the login"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function ShareAdminLogin({ login, name, onClose }: { login: AdminLogin; name: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const message = () =>
    `Namaste ${name}, here is your login for the Ojaskaraa admin:\n${window.location.origin}/admin\n\nEmail: ${login.email}\nPassword: ${login.password}\n\nAfter signing in, open the menu, choose "My login" and set your own password.\nPlease keep this private.`;
  return (
    <div className="rounded-2xl border-2 border-gold-300 bg-gold-100/60 p-5" role="status">
      <p className="flex items-start gap-2.5 text-base font-semibold text-plum-900">
        <Icon name="key" className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
        <span>Send this to {name} now. The password is shown only this one time.</span>
      </p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-xl bg-white px-4 py-3">
          <dt className="text-sm font-medium text-plum-500">Email</dt>
          <dd className="select-all break-all text-lg font-bold text-plum-900">{login.email}</dd>
        </div>
        <div className="min-w-0 rounded-xl bg-white px-4 py-3">
          <dt className="text-sm font-medium text-plum-500">Password</dt>
          <dd className="select-all break-all font-mono text-xl font-bold tracking-wider text-plum-900">{login.password}</dd>
        </div>
      </dl>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Button type="button" kind="whatsapp" icon="send" onClick={() => window.open(whatsappHref(null, message()), "_blank", "noopener")}>
          WhatsApp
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
        <Button type="button" kind="outline" icon="check" onClick={onClose}>
          I have sent it
        </Button>
      </div>
    </div>
  );
}
