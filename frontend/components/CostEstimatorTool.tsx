"use client";

import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";

export type EstimatorRates = {
  cementPerBag: number;
  sandPerCuFt: number;
  aggregatePerCuFt: number;
  brickPerPc: number;
  steelPerKg: number;
  economyRatePerSqFt: number;
  standardRatePerSqFt: number;
  premiumRatePerSqFt: number;
};

const MIX_RATIOS: { label: string; parts: [number, number, number] }[] = [
  { label: "M10 (1:3:6)", parts: [1, 3, 6] },
  { label: "M15 (1:2:4)", parts: [1, 2, 4] },
  { label: "M20 (1:1.5:3)", parts: [1, 1.5, 3] },
  { label: "M25 (1:1:2)", parts: [1, 1, 2] },
];

const WALL_TYPES: { label: string; thicknessFt: number }[] = [
  { label: `4.5" Half Brick`, thicknessFt: 0.375 },
  { label: `9" Full Brick`, thicknessFt: 0.75 },
  { label: `13.5" One and Half`, thicknessFt: 1.125 },
];

const QUALITY_TIERS = [
  { key: "economy" as const, label: "Economy", blurb: "Basic materials & finishing" },
  { key: "standard" as const, label: "Standard", blurb: "Mid-range materials & finishing" },
  { key: "premium" as const, label: "Premium", blurb: "High-end materials & finishing" },
];

const BRICKS_PER_CU_FT = 13.5;
const DRY_VOLUME_FACTOR = 1.54;
const MORTAR_VOLUME_FACTOR = 0.3;
const MORTAR_DRY_FACTOR = 1.33;
const MORTAR_MIX_RATIO: [number, number] = [1, 6];
const CU_FT_PER_CEMENT_BAG = 1.226;

function formatNPR(n: number) {
  if (!isFinite(n) || n <= 0) return "0";
  return Math.round(n).toLocaleString("en-US");
}

function clamp(n: number, min: number) {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, n);
}

const FIELD =
  "w-full border border-bone/35 bg-ink-950 px-3.5 py-3 text-base text-bone outline-none transition-colors duration-300 hover:border-bone/60 focus:border-gold-300";

function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  suffix?: string;
}) {
  const id = useId();
  // Holds what is being typed, so the box can be empty for a moment.
  const [draft, setDraft] = useState(String(value));
  return (
    <div className="flex flex-col justify-end">
      <label htmlFor={id} className="block text-sm text-bone/70">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={draft}
          step={step}
          min={min}
          onChange={(e) => {
            setDraft(e.target.value);
            onChange(clamp(parseFloat(e.target.value), min));
          }}
          onBlur={() => setDraft(String(value))}
          className={FIELD}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-bone/65">{suffix}</span>
        )}
      </div>
    </div>
  );
}

function ResultRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-bone/10 py-3 last:border-0">
      <span className={`text-sm ${strong ? "text-gold-200" : "text-bone/65"}`}>{label}</span>
      <span className={`tabular-nums ${strong ? "text-lg text-gold-200" : "text-sm text-bone"}`}>{value}</span>
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 flex-1 rounded-full px-3 text-[13px] font-medium transition-colors duration-500 ${
        active ? "bg-bone text-ink-950" : "text-bone/70 hover:text-gold-200"
      }`}
    >
      {children}
    </button>
  );
}

function StepHeader({
  step,
  icon,
  title,
  subtitle,
}: {
  step: number;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-5">
      <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-300/40 text-gold-200">{icon}</div>
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-gold-300/90">Step {step}</p>
        <h2 className="mt-2 font-serif text-2xl leading-tight text-bone md:text-3xl">{title}</h2>
        <p className="mt-2 text-[15px] text-bone/65">{subtitle}</p>
      </div>
    </div>
  );
}

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-gradient-to-br from-gold-200/60 via-gold-500/25 to-gold-300/45 p-px shadow-[0_36px_60px_-32px_rgba(0,0,0,0.9)]">
      <div className="bg-[linear-gradient(145deg,#241a36,#1b122a_55%,#20172f)] p-6 md:p-12">{children}</div>
    </section>
  );
}

function ProjectEstimator({ rates }: { rates: EstimatorRates }) {
  const [area, setArea] = useState(700);
  const [floors, setFloors] = useState(1);
  const [tier, setTier] = useState<"economy" | "standard" | "premium">("standard");

  const rate =
    tier === "economy" ? rates.economyRatePerSqFt : tier === "premium" ? rates.premiumRatePerSqFt : rates.standardRatePerSqFt;
  const totalBuiltUpArea = area * floors;
  const total = totalBuiltUpArea * rate;

  return (
    <CardShell>
      <StepHeader
        step={1}
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M3 10h18M8 2v4M16 2v4M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01M16 18h.01" />
          </svg>
        }
        title="Quick Project Estimate"
        subtitle="Get a whole-house ballpark in seconds — start here"
      />

      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-14">
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-4">
            <NumberField label="Built-up Area (per floor)" value={area} onChange={setArea} suffix="sq.ft" />
            <NumberField label="Number of Floors" value={floors} onChange={setFloors} min={1} />
          </div>
          <p className="text-sm text-bone/65">
            Total built-up area: <span className="text-bone">{totalBuiltUpArea.toLocaleString("en-US")} sq.ft</span> ({area}{" "}
            sq.ft × {floors} {floors === 1 ? "floor" : "floors"})
          </p>

          <div>
            <p id="quality" className="block text-sm text-bone/70">
              Finishing quality
            </p>
            <div role="group" aria-labelledby="quality" className="mt-2 grid grid-cols-3 gap-2">
              {QUALITY_TIERS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTier(t.key)}
                  aria-pressed={tier === t.key}
                  className={`min-h-12 border text-[13px] font-medium transition-colors duration-500 ${
                    tier === t.key ? "border-gold-200 bg-gold-200 text-ink-950" : "border-bone/35 text-bone/80 hover:border-gold-200/70 hover:text-gold-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-bone/65">
              {QUALITY_TIERS.find((t) => t.key === tier)?.blurb} · Current rate{" "}
              <span className="text-gold-200">NPR {formatNPR(rate)}</span> / sq.ft
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center border-t border-bone/15 pt-10 md:border-l md:border-t-0 md:pl-14 md:pt-0">
          <p className="text-sm text-bone/70">Estimated project cost</p>
          <p aria-live="polite" className="mt-3 font-serif text-4xl tabular-nums leading-none text-gold-200 md:text-5xl">
            NPR {formatNPR(total)}
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-bone/65">
            A rough guide at a flat rate per sq.ft. The final cost depends on your site, material prices at the time and
            your design.
          </p>
          <div className="mt-8">
            <Button href="/contact" variant="solid">
              Get a Precise Quote
            </Button>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function MaterialCalculator({ rates }: { rates: EstimatorRates }) {
  const [tab, setTab] = useState<"concrete" | "steel" | "bricks">("concrete");

  const [mixIndex, setMixIndex] = useState(2);
  const [length, setLength] = useState(20);
  const [width, setWidth] = useState(15);
  const [thick, setThick] = useState(0.42);

  const [wallLength, setWallLength] = useState(20);
  const [wallHeight, setWallHeight] = useState(10);
  const [wallTypeIndex, setWallTypeIndex] = useState(1);

  const [barDiameter, setBarDiameter] = useState(12);
  const [barLength, setBarLength] = useState(12);
  const [barQty, setBarQty] = useState(10);

  const concrete = useMemo(() => {
    const parts = MIX_RATIOS[mixIndex].parts;
    const sum = parts[0] + parts[1] + parts[2];
    const wetVolume = length * width * thick;
    const dryVolume = wetVolume * DRY_VOLUME_FACTOR;
    const cementCuFt = dryVolume * (parts[0] / sum);
    const sandCuFt = dryVolume * (parts[1] / sum);
    const aggCuFt = dryVolume * (parts[2] / sum);
    const cementBags = cementCuFt / CU_FT_PER_CEMENT_BAG;
    const cost = cementBags * rates.cementPerBag + sandCuFt * rates.sandPerCuFt + aggCuFt * rates.aggregatePerCuFt;
    return { cementBags, sandCuFt, aggCuFt, cost };
  }, [mixIndex, length, width, thick, rates]);

  const steel = useMemo(() => {
    const weightKg = (barDiameter * barDiameter * barLength * barQty) / 162;
    const cost = weightKg * rates.steelPerKg;
    return { weightKg, cost };
  }, [barDiameter, barLength, barQty, rates]);

  const bricks = useMemo(() => {
    const wallVolume = wallLength * wallHeight * WALL_TYPES[wallTypeIndex].thicknessFt;
    const totalBricks = wallVolume * BRICKS_PER_CU_FT;
    const mortarWet = wallVolume * MORTAR_VOLUME_FACTOR;
    const mortarDry = mortarWet * MORTAR_DRY_FACTOR;
    const [c, s] = MORTAR_MIX_RATIO;
    const cementCuFt = mortarDry * (c / (c + s));
    const sandCuFt = mortarDry * (s / (c + s));
    const cementBags = cementCuFt / CU_FT_PER_CEMENT_BAG;
    const cost = totalBricks * rates.brickPerPc + cementBags * rates.cementPerBag + sandCuFt * rates.sandPerCuFt;
    return { totalBricks, cementBags, sandCuFt, cost };
  }, [wallLength, wallHeight, wallTypeIndex, rates]);

  return (
    <CardShell>
      <StepHeader
        step={2}
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m14 2 1.5 1.5a2.12 2.12 0 0 1 0 3L5 17l-4 1 1-4L12.5 3.5a2.12 2.12 0 0 1 3 0Z" />
            <path d="M11.5 6.5 15.5 10.5" />
          </svg>
        }
        title="Detailed Material Calculator"
        subtitle="Already have drawings? Work out exact quantities for one job"
      />
      <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-bone/65">
        This calculates materials and cost for <span className="text-bone">one specific</span> slab, wall, or rebar
        job — not your whole house. For a whole-project ballpark, use Step 1 above.
      </p>

      <div className="mt-8 flex gap-1 rounded-full border border-bone/20 p-1">
        <TabButton active={tab === "concrete"} onClick={() => setTab("concrete")}>
          Concrete/Plaster
        </TabButton>
        <TabButton active={tab === "steel"} onClick={() => setTab("steel")}>
          Steel
        </TabButton>
        <TabButton active={tab === "bricks"} onClick={() => setTab("bricks")}>
          Bricks
        </TabButton>
      </div>

      {tab === "concrete" && (
        <div className="mt-8 space-y-7">
          <div>
            <label htmlFor="mix" className="block text-sm text-bone/70">
              Mix ratio
            </label>
            <select
              id="mix"
              value={mixIndex}
              onChange={(e) => setMixIndex(parseInt(e.target.value))}
              className={`mt-2 ${FIELD}`}
            >
              {MIX_RATIOS.map((m, i) => (
                <option key={m.label} value={i}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <NumberField label="Length" value={length} onChange={setLength} suffix="ft" />
            <NumberField label="Width" value={width} onChange={setWidth} suffix="ft" />
            <NumberField label="Thickness" value={thick} onChange={setThick} step={0.05} suffix="ft" />
          </div>
          <div aria-live="polite" className="border-t border-bone/15 pt-2">
            <ResultRow label="Cement (50kg bags)" value={`${Math.round(concrete.cementBags)} bags`} />
            <ResultRow label="Sand" value={`${Math.round(concrete.sandCuFt)} cu.ft`} />
            <ResultRow label="Aggregate" value={`${Math.round(concrete.aggCuFt)} cu.ft`} />
            <ResultRow label="Estimated cost" value={`Rs. ${formatNPR(concrete.cost)}`} strong />
          </div>
        </div>
      )}

      {tab === "steel" && (
        <div className="mt-8 space-y-7">
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <NumberField label="Diameter" value={barDiameter} onChange={setBarDiameter} suffix="mm" />
            <NumberField label="Length" value={barLength} onChange={setBarLength} step={0.5} suffix="m" />
            <NumberField label="Quantity" value={barQty} onChange={setBarQty} min={1} suffix="pcs" />
          </div>
          <p className="text-sm text-bone/65">Formula: (D&sup2; &divide; 162) &times; Length &times; Qty</p>
          <div aria-live="polite" className="border-t border-bone/15 pt-2">
            <ResultRow label="Total Weight" value={`${steel.weightKg.toFixed(1)} kg`} />
            <ResultRow label="Estimated cost" value={`Rs. ${formatNPR(steel.cost)}`} strong />
          </div>
        </div>
      )}

      {tab === "bricks" && (
        <div className="mt-8 space-y-7">
          <div>
            <label htmlFor="wall" className="block text-sm text-bone/70">
              Wall type
            </label>
            <select
              id="wall"
              value={wallTypeIndex}
              onChange={(e) => setWallTypeIndex(parseInt(e.target.value))}
              className={`mt-2 ${FIELD}`}
            >
              {WALL_TYPES.map((w, i) => (
                <option key={w.label} value={i}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumberField label="Wall Length" value={wallLength} onChange={setWallLength} suffix="ft" />
            <NumberField label="Wall Height" value={wallHeight} onChange={setWallHeight} suffix="ft" />
          </div>
          <div aria-live="polite" className="border-t border-bone/15 pt-2">
            <ResultRow label="Total Bricks" value={`${Math.round(bricks.totalBricks).toLocaleString("en-US")} pcs`} />
            <ResultRow label="Mortar Cement" value={`${Math.round(bricks.cementBags)} bags`} />
            <ResultRow label="Mortar Sand" value={`${bricks.sandCuFt.toFixed(1)} cu.ft`} />
            <ResultRow label="Estimated cost" value={`Rs. ${formatNPR(bricks.cost)}`} strong />
          </div>
        </div>
      )}
    </CardShell>
  );
}

export function CostEstimatorTool({ rates }: { rates: EstimatorRates }) {
  return (
    <div className="flex flex-col gap-10 md:gap-16">
      <ProjectEstimator rates={rates} />
      <MaterialCalculator rates={rates} />
    </div>
  );
}
