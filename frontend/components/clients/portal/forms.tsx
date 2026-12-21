"use client";

import { useRef, useState, useTransition } from "react";
import { changePassword, sendMessage, signIn, type Outcome } from "@/app/client/actions";

const input =
  "mt-2 w-full border border-bone/35 bg-transparent px-4 py-3 text-base text-bone outline-none transition-colors duration-500 placeholder:text-bone/45 focus:border-gold-200";
const button =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-bone px-7 text-sm font-medium text-ink-950 transition-colors duration-500 hover:bg-gold-100 disabled:opacity-60";

function useOutcome(action: (form: FormData) => Promise<Outcome>) {
  const [pending, start] = useTransition();
  const [outcome, setOutcome] = useState<Outcome>({});
  const ref = useRef<HTMLFormElement>(null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      try {
        const result = (await action(form)) ?? {};
        setOutcome(result);
        if (result.done) ref.current?.reset();
      } catch (error) {
        // Redirects travel as errors and must go through.
        if (typeof (error as { digest?: unknown })?.digest === "string") throw error;
        setOutcome({ error: "The connection dropped. Please try again." });
      }
    });
  };
  return { pending, outcome, form: { ref, onSubmit } };
}

function Note({ outcome }: { outcome: Outcome }) {
  if (outcome.error) return <p role="alert" className="text-sm leading-relaxed text-red-300">{outcome.error}</p>;
  if (outcome.done) return <p role="status" className="text-sm leading-relaxed text-gold-200">{outcome.done}</p>;
  return null;
}

export function SignInForm() {
  const { pending, outcome, form } = useOutcome(signIn);
  const [shown, setShown] = useState(false);
  return (
    <form {...form} className="grid gap-6">
      <label className="block text-sm text-gold-200">
        Username
        <input name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false} className={input} />
      </label>
      <div>
        <div className="flex items-end justify-between">
          <label htmlFor="password" className="text-sm text-gold-200">
            Password
          </label>
          <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className="-my-3 py-3 text-sm text-bone/70 hover:text-gold-200">
            {shown ? "Hide" : "Show"}
          </button>
        </div>
        <input id="password" name="password" type={shown ? "text" : "password"} required autoComplete="current-password" autoCapitalize="none" className={input} />
      </div>
      <Note outcome={outcome} />
      <button disabled={pending} className={button}>
        {pending ? "Opening…" : "See my home"}
      </button>
    </form>
  );
}

export function MessageForm({ homeId }: { homeId: string }) {
  const { pending, outcome, form } = useOutcome(sendMessage.bind(null, homeId));
  return (
    <form {...form} className="grid gap-4">
      <label className="block text-sm text-gold-200">
        Your message
        <textarea name="body" required rows={3} maxLength={2000} className={input} />
      </label>
      <Note outcome={outcome} />
      <div>
        <button disabled={pending} className={button}>
          {pending ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm({ username }: { username: string }) {
  const { pending, outcome, form } = useOutcome(changePassword);
  return (
    <form {...form} className="grid max-w-sm gap-5">
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      <label className="block text-sm text-gold-200">
        Current password
        <input name="current" type="password" required autoComplete="current-password" className={input} />
      </label>
      <label className="block text-sm text-gold-200">
        New password, at least 8 characters
        <input name="next" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={input} />
      </label>
      <Note outcome={outcome} />
      <div>
        <button disabled={pending} className={button}>
          {pending ? "Changing…" : "Change password"}
        </button>
      </div>
    </form>
  );
}
