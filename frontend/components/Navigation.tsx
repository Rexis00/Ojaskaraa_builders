"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { LionMark } from "./LionMark";
import { GoldWordmark } from "./ui/GoldWordmark";

const simpleLinks = [
  { label: "Our Approach", href: "/services" },
  { label: "Construction", href: "/construction-projects" },
  { label: "Estimate", href: "/cost-estimator" },
  { label: "Team", href: "/team" },
  { label: "Reviews", href: "/testimonials" },
  { label: "Social", href: "/social" },
  { label: "Contact", href: "/contact" },
];

const designLinks = [
  { label: "Interior Design", href: "/design/interior" },
  { label: "Exterior Design", href: "/design/exterior" },
];

function PhoneGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

export function Navigation({
  phone,
}: {
  phone?: string | null;
}) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<"design" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const diff = latest - lastY.current;
    if (diff > 4) {
      setOpenMenu(null);
    }
    if (latest < 80) {
      setHidden(false);
    } else if (diff > 4) {
      setHidden(true);
    } else if (diff < -4) {
      setHidden(false);
    }
    lastY.current = latest;
  });

  useEffect(() => {
    if (!openMenu) return;
    function handleOutside(e: PointerEvent) {
      const target = e.target as HTMLElement;
      if (
        navRef.current &&
        !navRef.current.contains(target) &&
        !target.closest("[data-mega-menu-portal]")
      ) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [openMenu]);

  useEffect(() => {
    if (!mobileOpen) return;
    // Hold the page still behind the menu, and keep the keyboard inside it.
    const root = document.documentElement;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileOpen(false);
      toggleRef.current?.focus();
    };
    root.style.overflow = "hidden";
    lenis?.stop();
    behind.forEach((el) => (el.inert = true));
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      lenis?.start();
      behind.forEach((el) => (el.inert = false));
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <motion.header
      animate={{ y: hidden ? "-130%" : "0%" }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onFocusCapture={() => setHidden(false)}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-2 rounded-full border border-gold-500/25 bg-ink-950/55 px-2 py-2 shadow-[0_10px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(253,243,208,0.06)] backdrop-blur-xl backdrop-saturate-150 sm:gap-4 sm:px-3">
          <Link href="/" className="flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-2 sm:pr-3" onClick={() => setMobileOpen(false)}>
            <LionMark size={38} />
            <GoldWordmark className="hidden h-8 w-auto sm:block lg:hidden min-[1200px]:block" fontSize={40} />
          </Link>

          <nav
            ref={navRef}
            className="no-scrollbar hidden min-w-0 flex-1 items-center justify-between gap-0.5 overflow-x-auto rounded-full bg-ink-800/40 p-1.5 lg:flex min-[1360px]:gap-1"
          >
            <NavPill href="/" label="Home" active={isActive("/")} />
            <NavPill href="/projects" label="Projects" active={isActive("/projects")} />

            <MegaMenuTrigger
              label="Design"
              active={isActive("/design")}
              open={openMenu === "design"}
              onToggle={() => setOpenMenu((v) => (v === "design" ? null : "design"))}
            >
              {designLinks.map((d) => (
                <MenuTextLink key={d.label} href={d.href} onClick={() => setOpenMenu(null)}>
                  {d.label}
                </MenuTextLink>
              ))}
            </MegaMenuTrigger>

            {simpleLinks.map((l) => (
              <NavPill key={l.href} href={l.href} label={l.label} active={isActive(l.href)} />
            ))}
          </nav>

          {phone ? (
            <a
              href={`tel:+977${phone.replace(/\D/g, "")}`}
              aria-label={`Call +977 ${phone}`}
              className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink-800/70 text-gold-200 transition-colors hover:bg-ink-700 lg:ml-0"
            >
              <PhoneGlyph />
            </a>
          ) : (
            <span />
          )}

          <button
            ref={toggleRef}
            className="relative z-[70] flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full bg-ink-800/70 text-bone lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className={`block h-px w-5 bg-gold-300 transition-transform duration-500 ease-expo ${mobileOpen ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`block h-px bg-gold-300 transition-all duration-500 ease-expo ${mobileOpen ? "w-5 -translate-y-[3.5px] -rotate-45" : "w-3.5 self-end mr-[11px]"}`} />
          </button>
        </div>

        <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} phone={phone} isActive={isActive} />
      </div>
    </motion.header>
  );
}

function NavPill({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`group relative whitespace-nowrap rounded-full px-2.5 py-2.5 text-[13px] min-[1360px]:px-4 font-semibold tracking-wide transition-colors duration-300 ${
        active ? "text-ink-950" : "text-bone/80 hover:text-gold-200"
      }`}
    >
      {active && (
        <motion.span
          layoutId="nav-active-pill"
          className="absolute inset-0 rounded-full bg-gold-metal shadow-[0_4px_20px_-4px_rgba(234,190,58,0.6)]"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}
      {!active && (
        <span className="absolute inset-x-2.5 bottom-1.5 min-[1360px]:inset-x-4 h-px origin-left scale-x-0 bg-gold-300/70 transition-transform duration-500 ease-expo group-hover:scale-x-100" />
      )}
      <span className="relative">{label}</span>
    </Link>
  );
}

const mobileLinks = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  ...designLinks,
  ...simpleLinks,
];

function MobileMenu({
  open,
  onClose,
  phone,
  isActive,
}: {
  open: boolean;
  onClose: () => void;
  phone?: string | null;
  isActive: (href: string) => boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-menu"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[45] overflow-y-auto bg-ink-950 lg:hidden"
        >
          <div className="relative flex min-h-full flex-col justify-between px-7 pb-10 pt-28">
            <nav className="flex flex-col">
              {mobileLinks.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.08 + i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-bone/10"
                >
                  <Link href={l.href} onClick={onClose} className="flex items-baseline gap-4 py-3.5">
                    <span className={`font-serif text-2xl ${isActive(l.href) ? "text-gold-200" : "text-bone"}`}>{l.label}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>
            {phone && (
              <motion.a
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                href={`tel:+977${phone.replace(/\D/g, "")}`}
                className="mt-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-gold-200"
              >
                <PhoneGlyph /> +977 {phone}
              </motion.a>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function MegaMenuTrigger({
  label,
  active,
  open,
  onToggle,
  children,
}: {
  label: string;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    function updatePos() {
      const rect = btnRef.current?.getBoundingClientRect();
      if (rect) setPos({ left: rect.left + rect.width / 2, top: rect.bottom + 16 });
    }
    updatePos();
    window.addEventListener("resize", updatePos);
    return () => window.removeEventListener("resize", updatePos);
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2.5 text-[13px] min-[1360px]:px-4 font-semibold tracking-wide transition-colors duration-300 ${
          active
            ? "bg-gold-metal text-ink-950 shadow-[0_4px_20px_-4px_rgba(234,190,58,0.6)]"
            : open
              ? "bg-ink-700 text-gold-200"
              : "text-bone/80 hover:text-gold-200"
        }`}
      >
        {label}
        <span className={`h-1 w-1 rotate-45 border-b border-r border-current transition-transform ${open ? "-rotate-[135deg]" : ""}`} />
      </button>
      {open &&
        pos &&
        mounted &&
        createPortal(
          <div
            data-mega-menu-portal
            className="fixed z-[60] -translate-x-1/2"
            style={{ left: pos.left, top: pos.top }}
          >
            <div className="min-w-[200px] overflow-hidden rounded-[28px] border border-gold-700/30 bg-ink-950 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
              <div className="flex flex-col gap-1 p-2">{children}</div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function MenuTextLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold text-bone/80 normal-case tracking-normal transition-colors hover:bg-ink-800/70 hover:text-gold-200"
    >
      {children}
    </Link>
  );
}
