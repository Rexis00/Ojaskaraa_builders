import { prisma } from "@/lib/prisma";
import { updateCostEstimatorRates } from "./actions";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { PageHeader } from "@/components/admin/AdminUI";
import { Card, CardTitle, field, label } from "@/components/simple/ui";

function Field({
  name,
  label: text,
  defaultValue,
  suffix,
}: {
  name: string;
  label: string;
  defaultValue: number;
  suffix: string;
}) {
  return (
    <div>
      <label className={label} htmlFor={name}>
        {text}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-base font-semibold text-plum-500">Rs</span>
        <input
          id={name}
          name={name}
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          defaultValue={defaultValue}
          className={`${field} pl-12`}
        />
      </div>
      <p className="mt-1 text-sm text-plum-500">{suffix}</p>
    </div>
  );
}

export default async function CostEstimatorAdminPage() {
  const rates = await prisma.costEstimatorRates.findUnique({ where: { id: "singleton" } });

  const defaults = {
    cementPerBag: rates?.cementPerBag ?? 850,
    sandPerCuFt: rates?.sandPerCuFt ?? 90,
    aggregatePerCuFt: rates?.aggregatePerCuFt ?? 85,
    brickPerPc: rates?.brickPerPc ?? 18,
    steelPerKg: rates?.steelPerKg ?? 115,
    economyRatePerSqFt: rates?.economyRatePerSqFt ?? 2800,
    standardRatePerSqFt: rates?.standardRatePerSqFt ?? 3500,
    premiumRatePerSqFt: rates?.premiumRatePerSqFt ?? 4500,
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        icon="calculator"
        title="Cost Estimator Rates"
        intro="The prices your website's cost calculator uses. Change them when material prices or your rates change, then press Save."
      />

      <SaveForm action={updateCostEstimatorRates} className="space-y-6">
        <Card>
          <CardTitle icon="money" title="Material prices" note="Used to work out the cost of cement, sand, bricks and steel." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="cementPerBag" label="Cement" defaultValue={defaults.cementPerBag} suffix="Price for one 50 kg bag" />
            <Field name="sandPerCuFt" label="Sand" defaultValue={defaults.sandPerCuFt} suffix="Price for one cubic foot (cu.ft)" />
            <Field name="aggregatePerCuFt" label="Aggregate (gitti)" defaultValue={defaults.aggregatePerCuFt} suffix="Price for one cubic foot (cu.ft)" />
            <Field name="brickPerPc" label="Brick" defaultValue={defaults.brickPerPc} suffix="Price for one brick" />
            <Field name="steelPerKg" label="Steel (rod)" defaultValue={defaults.steelPerKg} suffix="Price for one kg" />
          </div>
        </Card>

        <Card>
          <CardTitle icon="home" title="House building rates" note="Your price for each square foot (sq.ft) of a whole house, by finishing quality." />
          <div className="grid gap-5 sm:grid-cols-3">
            <Field name="economyRatePerSqFt" label="Economy" defaultValue={defaults.economyRatePerSqFt} suffix="Per sq.ft" />
            <Field name="standardRatePerSqFt" label="Standard" defaultValue={defaults.standardRatePerSqFt} suffix="Per sq.ft" />
            <Field name="premiumRatePerSqFt" label="Premium" defaultValue={defaults.premiumRatePerSqFt} suffix="Per sq.ft" />
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <SaveButton label="Save prices" />
        </div>
      </SaveForm>
    </div>
  );
}
