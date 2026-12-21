import Link from "next/link";
import { ReactNode } from "react";

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "text";
  className?: string;
};

function Arrow() {
  return (
    <span className="relative flex h-3.5 w-3.5 overflow-hidden">
      <svg viewBox="0 0 16 16" className="absolute inset-0 h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:translate-x-full" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M2 8h11M9 4l4 4-4 4" />
      </svg>
      <svg viewBox="0 0 16 16" className="absolute inset-0 h-3.5 w-3.5 -translate-x-full transition-transform duration-500 ease-expo group-hover:translate-x-0" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M2 8h11M9 4l4 4-4 4" />
      </svg>
    </span>
  );
}

/**
 * Quiet pill button: the label rolls to a second copy and the arrow slides
 * through on hover. "text" is an underlined link-style variant.
 */
export function Button({ href, children, variant = "outline", className = "" }: ButtonProps) {
  const external = /^(https?:|tel:|mailto:)/.test(href);

  const label = (
    <span className="relative flex h-[1.2em] flex-col overflow-hidden leading-[1.2em]">
      <span className="transition-transform duration-500 ease-expo group-hover:-translate-y-full">{children}</span>
      <span aria-hidden="true" className="absolute top-full transition-transform duration-500 ease-expo group-hover:-translate-y-full">
        {children}
      </span>
    </span>
  );

  const styles = {
    solid: "rounded-full bg-bone px-7 py-3.5 text-ink-950 hover:bg-gold-200",
    outline: "rounded-full border border-bone/25 px-7 py-3.5 text-bone hover:border-bone/60",
    text: "border-b border-bone/30 pb-1.5 pt-3 text-bone hover:border-gold-300 hover:text-gold-200",
  }[variant];

  const classes = `group relative inline-flex items-center gap-3 whitespace-nowrap text-[13px] font-medium tracking-[0.02em] transition-colors duration-500 ${styles} ${className}`;
  const inner = (
    <>
      {label}
      <Arrow />
    </>
  );

  return external ? (
    <a href={href} className={classes}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}
