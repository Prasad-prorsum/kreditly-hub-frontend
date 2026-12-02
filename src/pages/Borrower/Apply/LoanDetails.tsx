import { Card, Pill, PageHeader } from "@/CoreComponents/primitives";
import { currency, individualLoanPurposes, organizationLoanPurposes} from "@/StaticData/static-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EntityType } from "@/StaticData/static-data";


interface LoanDetailsProps {
    
  entity: EntityType;
  amount: number;
  tenure: number;
  purpose: string;
  error: string;
  busy: boolean;

  onAmountChange: (value: number) => void;
  onTenureChange: (value: number) => void;
  onPurposeChange: (value: string) => void;
  onNext: () => void;
}


export function LoanDetails({
  amount,
  tenure,
  entity,
  purpose,
  error,
  busy,
  onAmountChange,
  onTenureChange,
  onPurposeChange,
  onNext,
}: LoanDetailsProps) {
  const loanPurposes =
  entity === "individual"
    ? individualLoanPurposes
    : organizationLoanPurposes;
  return (
    <div>
      <PageHeader
        title="Apply for a loan"
        subtitle="Enter your loan requirements to find matched lenders."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="space-y-5">
            <div>
              <Label>Loan amount</Label>

              <Input
                type="text"
                inputMode="numeric"
                value={amount || ""}
                onChange={(e) => {
                  const value = e.target.value;

                  // Allow only numeric digits, maximum 9 digits
                  if (!/^\d{0,9}$/.test(value)) return;

                  onAmountChange(value === "" ? 0 : Number(value));
                }}
                className="mt-2"
                placeholder="Enter loan amount"
              />
            </div>

            <div>
              <Label>Tenure</Label>

              <Input
                type="text"
                inputMode="numeric"
                value={tenure || ""}
                onChange={(e) => {
                  const value = e.target.value;

                  // Allow only numeric digits, maximum 2 digits
                  if (!/^\d{0,2}$/.test(value)) return;

                  onTenureChange(value === "" ? 0 : Number(value));
                }}
                className="mt-2"
                placeholder="Enter tenure in months"
              />
            </div>

            <div>
  <Label>Purpose</Label>

 <select
  value={purpose ?? ""}
  onChange={(e) => onPurposeChange(e.target.value)}
  className={`mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25 ${
    purpose ? "text-foreground" : "text-muted-foreground"
  }`}
>
  <option value="" className="bg-blue-200 text-slate-700">
    Select Loan Purpose
  </option>

  {loanPurposes.map((p) => (
  <option
    key={p.value}
    value={p.value}
    className="text-foreground"
  >
    {p.label}
  </option>
  ))}
</select>
</div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end">
              <Button
                className="w-full sm:w-auto"
                disabled={busy}
                onClick={onNext}
              >
                {busy ? "Checking…" : "Next"}
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-foreground">Loan summary</p>

          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Amount" value={currency(amount || 0)} />

            <Row label="Tenure" value={`${tenure || 0} months`} />

            <Row label="Purpose" value={loanPurposes.find((p) => p.value === purpose)?.label || purpose} />
          </dl>
{/* 
          <Pill tone="info" className="mt-4">
            We'll find lenders matching your requirements
          </Pill> */}
        </Card>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">
        {label}
      </dt>

      <dd className="font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}