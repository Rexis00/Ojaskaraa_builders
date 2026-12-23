"use client";

import Link from "next/link";
import { forgetThisPhone } from "@/components/simple/pushDevice";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { NavIcon, type NavIconKey } from "@/components/admin/NavIcons";
import { Icon } from "@/components/simple/Icon";

type NavItem = { href: string; label: string; icon: NavIconKey };

/** The menu, in three plain groups: what you check every day, your website, and settings. */
const BASE_NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Every day",
    items: [
      { href: "/admin/clients", label: "Client Homes", icon: "home" },
      { href: "/admin/enquiries", label: "Enquiries", icon: "mail" },
    ],
  },
  {
    heading: "Your website",
    items: [
      { href: "/admin/hero", label: "Introduction Video", icon: "video" },
      { href: "/admin/projects", label: "Our Projects", icon: "grid" },
      { href: "/admin/design-portfolio", label: "Design Portfolio", icon: "image" },
      { href: "/admin/construction-projects", label: "Construction Projects", icon: "building" },
      { href: "/admin/services", label: "Services", icon: "tools" },
      { href: "/admin/team", label: "Team", icon: "people" },
      { href: "/admin/testimonials", label: "Reviews", icon: "star" },
      { href: "/admin/social", label: "Social", icon: "share" },
      { href: "/admin/media-coverage", label: "Media Coverage", icon: "newspaper" },
    ],
  },
  {
    heading: "Settings",
    items: [
      { href: "/admin/cost-estimator", label: "Cost Estimator Rates", icon: "calculator" },
      { href: "/admin/settings", label: "Site Settings", icon: "settings" },
    ],
  },
];

/**
 * The main account also sees the requests and the logins page; the business
 * owner sees the Ojaskaraa Assistant instead. Everyone has "My login".
 */
function navFor(main: boolean): { heading: string; items: NavItem[]; folded?: boolean }[] {
  if (main) {
    return [
      {
        heading: "Your work",
        items: [
          { href: "/admin/assistant", label: "Requests", icon: "list" },
          { href: "/admin/logins", label: "Logins", icon: "key" },
          { href: "/admin/my-login", label: "My login", icon: "user" },
        ],
      },
      // Everything else stays one tap away, for doing a request.
      ...BASE_NAV.map((group) => ({ ...group, folded: true })),
    ];
  }
  return BASE_NAV.map((group) => {
    if (group.heading === "Every day") {
      return { ...group, items: [{ href: "/admin/assistant", label: "Ojaskaraa Assistant", icon: "chat" } as NavItem, ...group.items] };
    }
    if (group.heading === "Settings") {
      return { ...group, items: [...group.items, { href: "/admin/my-login", label: "My login", icon: "user" } as NavItem] };
    }
    return group;
  });
}

const focusRing = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500";

export function AdminSidebar({
  email,
  main = false,
  newEnquiryCount = 0,
  newMessageCount = 0,
  requestCount = 0,
}: {
  email: string;
  main?: boolean;
  newEnquiryCount?: number;
  newMessageCount?: number;
  /** For the main account: requests waiting. For the owner: none (they get a notification when done). */
  requestCount?: number;
}) {
  const ADMIN_NAV = navFor(main);
  // The main account only hears about requests; the owner sees the business counts.
  const counts: Record<string, number> = main
    ? { "/admin/assistant": requestCount }
    : { "/admin/enquiries": newEnquiryCount, "/admin/clients": newMessageCount };
  const countWords: Record<string, string> = { "/admin/enquiries": "new", "/admin/clients": "unread", "/admin/assistant": "waiting" };
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const current = ADMIN_NAV.flatMap((g) => g.items).find((i) => isActive(i.href));
  const pageName = pathname === "/admin" ? "Home" : current?.label ?? "Admin";
  const totalNew = main ? requestCount : newEnquiryCount + newMessageCount;

  // The menu is a fixed column on big screens (lg, 1024px+). On phones and
  // tablets it slides in from the left, opened with the big Menu button.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* Top bar on phones and tablets */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className={`relative flex min-h-12 items-center gap-2 rounded-xl bg-plum-800 px-4 text-base font-semibold text-white ${focusRing}`}
        >
          <span className="flex flex-col gap-1" aria-hidden="true">
            <span className="block h-0.5 w-5 rounded bg-white" />
            <span className="block h-0.5 w-5 rounded bg-white" />
            <span className="block h-0.5 w-5 rounded bg-white" />
          </span>
          Menu
          {totalNew > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white ring-2 ring-white">
              {totalNew}
            </span>
          )}
        </button>
        <Link href="/admin" className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl ${focusRing}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark-160.png" alt="" className="h-9 w-9 shrink-0 object-contain" />
          <span className="truncate text-lg font-bold text-plum-900">{pageName}</span>
        </Link>
      </div>

      {open && <div className="fixed inset-0 z-40 bg-plum-900/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[88vw] shrink-0 flex-col overflow-y-auto border-r border-line bg-white transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-72 lg:max-w-none lg:translate-x-0 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-5">
          <Link href="/admin" className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl ${focusRing}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark-160.png" alt="" className="h-11 w-11 shrink-0 object-contain" />
            <span className="min-w-0">
              <span className="block font-serif text-xl font-semibold leading-tight text-plum-900">Ojaskaraa</span>
              <span className="block truncate text-sm text-plum-500">{email}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-line text-plum-800 hover:border-plum-700 lg:hidden ${focusRing}`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4" aria-label="Admin menu">
          <Link
            href="/admin"
            aria-current={pathname === "/admin" ? "page" : undefined}
            className={navClass(pathname === "/admin")}
          >
            <NavIcon icon="dashboard" className="h-6 w-6 shrink-0" />
            <span className="flex-1">Home</span>
          </Link>

          {(() => {
            const renderGroup = (group: (typeof ADMIN_NAV)[number]) => (
              <div key={group.heading} className="mt-5">
                <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.14em] text-plum-500">{group.heading}</p>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const active = isActive(item.href);
                    const count = counts[item.href] ?? 0;
                    return (
                      <li key={item.href}>
                        <Link href={item.href} aria-current={active ? "page" : undefined} className={navClass(active)}>
                          <NavIcon icon={item.icon} className="h-6 w-6 shrink-0" />
                          <span className="flex-1">{item.label}</span>
                          {count > 0 && (
                            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-red-600 px-2 text-sm font-bold text-white">
                              {count}
                              <span className="sr-only"> {countWords[item.href]}</span>
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
            const shown = ADMIN_NAV.filter((g) => !g.folded);
            const folded = ADMIN_NAV.filter((g) => g.folded);
            const insideFolded = folded.some((g) => g.items.some((i) => isActive(i.href)));
            return (
              <>
                {shown.map(renderGroup)}
                {folded.length > 0 && (
                  <details open={insideFolded || undefined} className="group mt-6 border-t border-line pt-3">
                    <summary className={`flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-xl px-3 text-base font-semibold text-plum-700 hover:bg-plum-100/60 [&::-webkit-details-marker]:hidden ${focusRing}`}>
                      <span className="flex-1">Everything else</span>
                      <Icon name="arrow" className="h-5 w-5 transition-transform group-open:rotate-90" />
                    </summary>
                    {folded.map(renderGroup)}
                  </details>
                )}
              </>
            );
          })()}
        </nav>

        <div className="space-y-2 border-t border-line p-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold-400 px-4 text-base font-bold text-plum-900 hover:bg-gold-300 ${focusRing}`}
          >
            <Icon name="globe" className="h-5 w-5" />
            View my website
          </a>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await forgetThisPhone("admin");
                await fetch("/api/admin/auth/logout", { method: "POST" });
                router.push("/admin/login");
                router.refresh();
              })
            }
            className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-line bg-white px-4 text-base font-semibold text-plum-900 hover:border-plum-700 disabled:opacity-60 ${focusRing}`}
          >
            <Icon name="logout" className="h-5 w-5" />
            {pending ? "Logging out…" : "Log out"}
          </button>
        </div>
      </aside>
    </>
  );
}

function navClass(active: boolean) {
  return `relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-base transition-colors ${focusRing} ${
    active
      ? "bg-plum-100 font-bold text-plum-900 before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-gold-500"
      : "font-medium text-plum-800 hover:bg-paper hover:text-plum-900"
  }`;
}
