export function GoldLabel({
  children,
  className = "text-[11px]",
  align = "center",
  tracking = "tracking-[0.24em]",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "center" | "start";
  tracking?: string;
  /** Accepted for compatibility; no longer displayed. */
  index?: string;
}) {
  return (
    <span className={`inline-flex ${align === "start" ? "items-start" : "items-center"} gap-3 font-mono uppercase ${tracking} text-gold-300/90 ${className}`}>
      <span className={`h-1 w-1 shrink-0 rounded-full bg-gold-400 ${align === "start" ? "mt-[0.55em]" : ""}`} />
      {children}
    </span>
  );
}
