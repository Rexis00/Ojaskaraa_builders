/** Stops notifications on this phone for whoever is signing out. Never blocks signing out for long. */
export async function forgetThisPhone(audience: "admin" | "client") {
  const work = (async () => {
    if (!("serviceWorker" in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration(audience === "admin" ? "/admin/notify/" : "/client/notify/");
    const sub = await reg?.pushManager?.getSubscription();
    if (!sub) return;
    await fetch("/api/push", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audience, endpoint: sub.endpoint }),
    }).catch(() => {});
    await sub.unsubscribe().catch(() => {});
  })().catch(() => {});
  await Promise.race([work, new Promise((r) => setTimeout(r, 2500))]);
}
