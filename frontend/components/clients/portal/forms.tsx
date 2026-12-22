"use client";

import { useRef, useState, useTransition } from "react";
import { changePassword, sendMessage, signIn, type Outcome } from "@/app/client/actions";
import { Icon } from "@/components/simple/Icon";
import { Button, field, hint, label, Notice } from "@/components/simple/ui";
import { STRINGS, type Lang } from "./strings";

function useOutcome(action: (form: FormData) => Promise<Outcome>, dropped: string) {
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
        setOutcome({ error: dropped });
      }
    });
  };
  return { pending, outcome, form: { ref, onSubmit } };
}

/** Red box with role="alert" for a problem, green box with role="status" when it worked. */
function Note({ outcome }: { outcome: Outcome }) {
  if (outcome.error) return <Notice tone="red">{outcome.error}</Notice>;
  if (outcome.done) return <Notice tone="green">{outcome.done}</Notice>;
  return null;
}

function FieldLabel({ htmlFor, icon, children }: { htmlFor: string; icon: "user" | "lock" | "key" | "chat"; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={`${label} flex items-center gap-2`}>
      <Icon name={icon} className="h-5 w-5 text-plum-500" />
      {children}
    </label>
  );
}

export function SignInForm({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const { pending, outcome, form } = useOutcome(signIn, t.connectionDropped);
  const [shown, setShown] = useState(false);
  return (
    <form {...form} className="grid gap-5">
      <div>
        <FieldLabel htmlFor="username" icon="user">
          {t.username}
        </FieldLabel>
        <input id="username" name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false} className={`${field} min-h-14`} />
      </div>
      <div>
        <FieldLabel htmlFor="password" icon="lock">
          {t.password}
        </FieldLabel>
        <div className="relative mt-1.5">
          <input
            id="password"
            name="password"
            type={shown ? "text" : "password"}
            required
            autoComplete="current-password"
            autoCapitalize="none"
            className={`${field} !mt-0 min-h-14 pr-40`}
          />
          <button
            type="button"
            aria-pressed={shown}
            aria-controls="password"
            onClick={() => setShown(!shown)}
            className="absolute right-2 top-1/2 flex min-h-11 -translate-y-1/2 items-center gap-1.5 rounded-lg px-3 text-base font-semibold text-plum-800 hover:bg-plum-100 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
          >
            <Icon name="eye" className="h-5 w-5" />
            {shown ? t.hide : t.show}
          </button>
        </div>
      </div>
      <Note outcome={outcome} />
      <Button disabled={pending} icon="arrow" className="w-full">
        {pending ? t.signingIn : t.signInButton}
      </Button>
    </form>
  );
}

export function MessageForm({ homeId, lang }: { homeId: string; lang: Lang }) {
  const t = STRINGS[lang];
  const { pending, outcome, form } = useOutcome(sendMessage.bind(null, homeId), t.connectionDropped);
  return (
    <form {...form} className="grid gap-4">
      <div>
        <FieldLabel htmlFor="message-body" icon="chat">
          {t.yourMessage}
        </FieldLabel>
        <textarea id="message-body" name="body" required rows={4} maxLength={2000} placeholder={t.messagePlaceholder} className={field} />
      </div>
      <Note outcome={outcome} />
      <Button disabled={pending} icon="send" className="w-full sm:w-auto sm:justify-self-start">
        {pending ? t.sending : t.send}
      </Button>
    </form>
  );
}

export function PasswordForm({ username, lang }: { username: string; lang: Lang }) {
  const t = STRINGS[lang];
  const { pending, outcome, form } = useOutcome(changePassword, t.connectionDropped);
  return (
    <form {...form} className="grid max-w-md gap-5">
      <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />
      <div>
        <FieldLabel htmlFor="current-password" icon="lock">
          {t.currentPassword}
        </FieldLabel>
        <input id="current-password" name="current" type="password" required autoComplete="current-password" className={field} />
      </div>
      <div>
        <FieldLabel htmlFor="new-password" icon="key">
          {t.newPassword}
        </FieldLabel>
        <input
          id="new-password"
          name="next"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          aria-describedby="new-password-hint"
          className={field}
        />
        <p id="new-password-hint" className={hint}>
          {t.newPasswordHint}
        </p>
      </div>
      <Note outcome={outcome} />
      <Button disabled={pending} kind="outline" icon="key" className="w-full sm:w-auto sm:justify-self-start">
        {pending ? t.changing : t.changePassword}
      </Button>
    </form>
  );
}
