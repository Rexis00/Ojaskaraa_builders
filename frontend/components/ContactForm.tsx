"use client";

import { useRef, useState } from "react";
import { telHref } from "@/lib/phone";

type Status = "idle" | "sending" | "sent" | "failed";

const input =
  "mt-2.5 w-full border border-bone/40 bg-transparent px-4 py-3.5 text-base text-bone outline-none transition-colors duration-300 hover:border-bone/60 focus:border-gold-300";

/** Saves the enquiry for the team first; WhatsApp is then offered as the faster way to follow up. */
export function ContactForm({ phone }: { phone?: string | null }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const text = [
      "New inquiry from the website:",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      ...(data.phone ? [`Phone: ${data.phone}`] : []),
      "",
      `Message: ${data.message}`,
    ].join("\n");
    setWhatsapp(phone ? `https://wa.me/${telHref(phone).replace(/\D/g, "")}?text=${encodeURIComponent(text)}` : "");
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const reply = await res.json().catch(() => null);
        throw new Error(reply?.error || "Your message could not be sent.");
      }
      setStatus("sent");
      requestAnimationFrame(() => panel.current?.focus());
    } catch (err) {
      // A dropped connection throws a TypeError with a technical message.
      setError(err instanceof TypeError ? "We couldn’t reach our server." : (err as Error).message);
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div ref={panel} tabIndex={-1} role="status" className="border-t border-gold-300/40 pt-10 outline-none">
        <p className="font-serif text-3xl text-bone md:text-4xl">Thank you.</p>
        <p className="mt-4 max-w-md text-base leading-relaxed text-bone/70">
          Your message has reached our team and we will get back to you.
          {whatsapp && " For a faster reply, send it on WhatsApp too."}
        </p>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-block rounded-full border border-bone/30 px-7 py-3.5 text-[13px] font-medium text-bone transition-colors duration-500 hover:border-gold-200/70 hover:text-gold-200"
          >
            Send on WhatsApp
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="relative flex flex-col gap-7">
      <Field label="Name" name="name" autoComplete="name" maxLength={120} required />
      <Field label="Email" name="email" type="email" autoComplete="email" maxLength={200} required />
      <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" maxLength={40} />
      <div>
        <label className="text-sm text-gold-200/90" htmlFor="message">
          Tell us about your project
        </label>
        <textarea id="message" name="message" rows={5} required maxLength={4000} className={input} />
      </div>
      {/* Hidden from people; automated form-fillers complete it and are ignored. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="company-website">Leave this empty</label>
        <input id="company-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "failed" && (
        <div role="alert" className="border-l-2 border-gold-300 pl-4 text-[15px] leading-relaxed text-bone/85">
          <p>{error} What you wrote is still here.</p>
          <p className="mt-1">
            Please try again
            {whatsapp && (
              <>
                {", or "}
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-gold-200 underline underline-offset-4">
                  send it on WhatsApp
                </a>
              </>
            )}
            .
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-1 w-fit rounded-full bg-bone px-8 py-4 text-[13px] font-medium tracking-[0.02em] text-ink-950 transition-colors duration-500 hover:bg-gold-200 disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send Inquiry"}
      </button>
    </form>
  );
}

function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="text-sm text-gold-200/90" htmlFor={name}>
        {label}
      </label>
      <input id={name} name={name} className={input} {...rest} />
    </div>
  );
}
