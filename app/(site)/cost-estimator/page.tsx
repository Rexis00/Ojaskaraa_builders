import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { pageMeta } from "@/lib/meta";
import { Reveal } from "@/components/ui/Reveal";
import { CostEstimatorTool } from "@/components/CostEstimatorTool";
import { PageBody, PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = pageMeta({
  title: "House Construction Cost Estimator Nepal",
  description:
    "Free construction cost estimator for Nepal — cement, sand, aggregate, steel and per-square-foot house building rates from Ojaskaraa Builders, civil engineers serving Chitwan and Kathmandu.",
  path: "/cost-estimator",
});

const DEFAULT_RATES = {
  cementPerBag: 850,
  sandPerCuFt: 90,
  aggregatePerCuFt: 85,
  brickPerPc: 18,
  steelPerKg: 115,
  economyRatePerSqFt: 2800,
  standardRatePerSqFt: 3500,
  premiumRatePerSqFt: 4500,
};

export default async function CostEstimatorPage() {
  const saved = await prisma.costEstimatorRates.findUnique({ where: { id: "singleton" } });
  const rates = saved
    ? {
        cementPerBag: saved.cementPerBag,
        sandPerCuFt: saved.sandPerCuFt,
        aggregatePerCuFt: saved.aggregatePerCuFt,
        brickPerPc: saved.brickPerPc,
        steelPerKg: saved.steelPerKg,
        economyRatePerSqFt: saved.economyRatePerSqFt,
        standardRatePerSqFt: saved.standardRatePerSqFt,
        premiumRatePerSqFt: saved.premiumRatePerSqFt,
      }
    : DEFAULT_RATES;

  return (
    <PageBody>
      <PageIntro
        label="Plan Your Budget"
        title="Cost Estimator"
        text="Work out material quantities and a rough project budget for your build in Nepal, before you talk to us."
      />
      <Reveal delay={0.2} className="mt-14 md:mt-20">
        <CostEstimatorTool rates={rates} />
      </Reveal>
    </PageBody>
  );
}
