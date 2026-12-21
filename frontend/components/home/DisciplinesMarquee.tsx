const words = ["Residential", "Commercial", "Architecture", "Structural Engineering", "Interiors", "Exteriors", "Turnkey Construction"];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {words.map((w) => (
        <li key={w} className="flex items-center whitespace-nowrap font-serif text-lg text-bone/55 sm:text-xl">
          {w}
          <span className="mx-8 h-1 w-1 rounded-full bg-gold-400/70 sm:mx-12" />
        </li>
      ))}
    </ul>
  );
}

/**
 * A single quiet line of the firm's disciplines drifting slowly sideways at
 * a constant pace (pure CSS, so it's perfectly smooth and costs nothing).
 * Stops entirely for visitors who ask their device for reduced motion.
 */
export function DisciplinesMarquee() {
  return (
    <section aria-label="Our disciplines" className="relative overflow-hidden border-y border-bone/10 bg-ink-950 py-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink-950 to-transparent" />
      <div className="flex w-max animate-marquee">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
