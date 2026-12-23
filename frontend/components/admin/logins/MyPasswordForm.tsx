"use client";

import { useRef, useState, useTransition } from "react";
import { changeMyPassword } from "@/app/admin/(protected)/my-login/actions";
import { Button, Notice, field, hint, label } from "@/components/simple/ui";

export function MyPasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [show, setShow] = useState(false);
  const type = show ? "text" : "password";
  return (
    <form
      ref={form}
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setResult(null);
        start(async () => {
          const r = await changeMyPassword(new FormData(form.current!));
          if (r.ok) {
            form.current?.reset();
            setResult({ ok: true, text: "Your password is changed. Other phones and computers will ask you to sign in again." });
          } else setResult({ ok: false, text: r.error });
        });
      }}
    >
      <label className={label}>
        Current password
        <input name="current" type={type} required autoComplete="current-password" className={field} />
      </label>
      <label className={label}>
        New password
        <input name="next" type={type} required minLength={8} autoComplete="new-password" className={field} />
        <span className={hint}>At least 8 letters or numbers. Something only you know.</span>
      </label>
      <label className={label}>
        New password again
        <input name="again" type={type} required minLength={8} autoComplete="new-password" className={field} />
      </label>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 text-base font-semibold text-plum-800">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-6 w-6 accent-[#3a2a52]" />
        Show the passwords
      </label>
      {result && <Notice tone={result.ok ? "green" : "red"}>{result.text}</Notice>}
      <div>
        <Button type="submit" icon="key" disabled={pending}>
          {pending ? "Saving…" : "Change my password"}
        </Button>
      </div>
    </form>
  );
}
