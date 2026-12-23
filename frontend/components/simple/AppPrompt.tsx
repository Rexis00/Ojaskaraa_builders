"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { buttonClass, Notice } from "./ui";

/**
 * "Put this on your phone" and "Turn on notifications", in one friendly card.
 * It disappears once both are done, or for a week after "Not now".
 */

export type AppPromptText = {
  title: string;
  note: string;
  install: string;
  installComputer: string;
  turnOn: string;
  turningOn: string;
  on: string;
  blocked: string;
  iosTitle: string;
  iosSteps: [string, string, string];
  notNow: string;
  failed: string;
};

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const toKey = (base64: string) => {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

export function AppPrompt({ audience, publicKey, text }: { audience: "admin" | "client"; publicKey: string | null; text: AppPromptText }) {
  // The helper lives on a path with no pages, so it never touches how pages or photos load.
  const scope = audience === "admin" ? "/admin/notify/" : "/client/notify/";
  const reg = useRef<ServiceWorkerRegistration | null>(null);
  const hideKey = `ojas-app-hide-${audience}`;
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [canPush, setCanPush] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [justOn, setJustOn] = useState(false);
  const [touch, setTouch] = useState(true);

  useEffect(() => {
    const until = Number(localStorage.getItem(hideKey) || 0);
    setHidden(until > Date.now());
    setTouch(matchMedia("(pointer: coarse)").matches);
    setStandalone(matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    const supported = Boolean(publicKey) && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    setCanPush(supported);
    if ("Notification" in window) setPermission(Notification.permission);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const onInstalled = () => setInstall(null);
    addEventListener("beforeinstallprompt", onPrompt);
    addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope, updateViaCache: "none" })
        .then(async (registration) => {
          reg.current = registration;
          const sub = supported ? await registration.pushManager.getSubscription() : null;
          setSubscribed(Boolean(sub));
          // Tell the server again once per visit, in case this phone now belongs to someone else.
          if (sub && Notification.permission === "granted" && !sessionStorage.getItem(hideKey + "-sent")) {
            sessionStorage.setItem(hideKey + "-sent", "1");
            fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ audience, subscription: sub }) }).catch(() => {});
          }
        })
        .catch(() => {})
        .finally(() => setReady(true));
    } else setReady(true);

    return () => {
      removeEventListener("beforeinstallprompt", onPrompt);
      removeEventListener("appinstalled", onInstalled);
    };
  }, [audience, hideKey, publicKey, scope]);

  async function turnOn() {
    setBusy(true);
    setError("");
    try {
      const answer = await Notification.requestPermission();
      setPermission(answer);
      if (answer !== "granted") return;
      const registration = reg.current ?? (await navigator.serviceWorker.register("/sw.js", { scope, updateViaCache: "none" }));
      reg.current = registration;
      if (!registration.active) {
        await new Promise<void>((resolve) => {
          const worker = registration.installing ?? registration.waiting;
          if (!worker) return resolve();
          worker.addEventListener("statechange", () => worker.state === "activated" && resolve());
          setTimeout(resolve, 8000);
        });
      }
      const sub =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(publicKey!) }));
      const res = await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ audience, subscription: sub }) });
      if (!res.ok) throw new Error(String(res.status));
      setSubscribed(true);
      setJustOn(true);
      setTimeout(() => setJustOn(false), 6000);
    } catch {
      setError(text.failed);
    } finally {
      setBusy(false);
    }
  }

  async function addToPhone() {
    if (!install) return;
    await install.prompt();
    await install.userChoice.catch(() => null);
    setInstall(null);
  }

  function notNow() {
    localStorage.setItem(hideKey, String(Date.now() + 7 * 86_400_000));
    setHidden(true);
  }

  if (!ready || hidden) return null;
  if (justOn) {
    return (
      <Notice tone="green" icon="check">
        <span className="font-semibold">{text.on} ✓</span>
      </Notice>
    );
  }
  // iPhones can only get notifications from an app on the home screen.
  const iosNeedsInstall = ios && !standalone;
  const pushLeft = canPush && !subscribed && permission !== "denied" && !iosNeedsInstall;
  const blocked = canPush && !subscribed && permission === "denied";
  if (!install && !iosNeedsInstall && !pushLeft && !blocked) return null;

  return (
    <section className="rounded-2xl border-2 border-gold-300 bg-gradient-to-br from-white to-gold-100/60 p-5 shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)] sm:p-6">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold-400 text-plum-900">
          <Icon name="phone" className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-tight text-plum-900">{text.title}</h2>
          <p className="mt-1 text-base text-plum-500">{text.note}</p>
        </div>
      </div>

      {iosNeedsInstall && (
        <div className="mt-5 rounded-xl bg-white p-4">
          <p className="font-semibold text-plum-900">{text.iosTitle}</p>
          <ol className="mt-3 grid gap-2.5">
            {text.iosSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-base text-plum-800">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-plum-800 text-sm font-bold text-white">{i + 1}</span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {install && (
          <button type="button" onClick={addToPhone} className={buttonClass("primary")}>
            <Icon name="plus" className="h-6 w-6" />
            {touch ? text.install : text.installComputer}
          </button>
        )}
        {pushLeft && (
          <button type="button" onClick={turnOn} disabled={busy} className={buttonClass("gold")}>
            <Icon name="send" className="h-6 w-6" />
            {busy ? text.turningOn : text.turnOn}
          </button>
        )}
        <button type="button" onClick={notNow} className={buttonClass("outline", true)}>
          {text.notNow}
        </button>
      </div>

      {blocked && (
        <div className="mt-4">
          <Notice tone="amber">{text.blocked}</Notice>
        </div>
      )}
      {error && (
        <div className="mt-4">
          <Notice tone="red">{error}</Notice>
        </div>
      )}
    </section>
  );
}

export const ADMIN_APP_TEXT: AppPromptText = {
  title: "Get alerts on your phone",
  note: "A morning summary, new client messages and new enquiries, straight to your phone.",
  install: "Add to my phone",
  installComputer: "Install the app",
  turnOn: "Turn on notifications",
  turningOn: "Turning on…",
  on: "Notifications are on",
  blocked: "Notifications are blocked on this phone. Open the phone's Settings, find your browser, and allow Notifications.",
  iosTitle: "On iPhone, first put the admin on your home screen:",
  iosSteps: ["Tap the Share button (square with an arrow) at the bottom.", "Tap “Add to Home Screen”, then “Add”.", "Open “Ojas Admin” from your home screen and tap “Turn on notifications”."],
  notNow: "Not now",
  failed: "That did not work. Please check your internet and try again.",
};

/** For the main account, whose phone only hears about assistant requests. */
export const MAIN_APP_TEXT: AppPromptText = {
  ...ADMIN_APP_TEXT,
  note: "Hear about every new request from the business owner the moment it is sent.",
};
