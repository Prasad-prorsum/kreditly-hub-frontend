import { Card, PageHeader, Pill } from "@/CoreComponents/primitives";
import { currency } from "@/StaticData/static-data";
import { Button } from "@/components/ui/button";


import type { Lender } from "../types";
import { BankDetails } from "./BankDetails";

interface MatchedLendersProps {
  lenders: Lender[];
  selectedLenders: string[];
  amount: number;
  tenure: number;
  purpose: string;
  error: string;
  documentsLoading: boolean;

  onLenderSelect: (lenderId: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function MatchedLenders({
  lenders,
  selectedLenders,
  amount,
  tenure,
  purpose,
  error,
  documentsLoading,
  onLenderSelect,
  onContinue,
  onBack,
}: MatchedLendersProps) {
  return (
    <div>
      {/* <PageHeader
        title="Matched lenders"
        subtitle="Select up to 5 lenders for your loan application."
      /> */}
<BankDetails/>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          {/* <div className="space-y-3">
            {lenders.map((lender) => {
              const selected =
                selectedLenders.includes(lender.id);

              return (
                <button
                  key={lender.id}
                  type="button"
                  onClick={() =>
                    onLenderSelect(lender.id)
                  }
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-primary bg-primary-soft"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">
                        {lender.name}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Rate {lender.rate} · Processing fee{" "}
                        {lender.processingFee}
                      </p>
                    </div>

                    <Pill
                      tone={
                        selected
                          ? "success"
                          : "info"
                      }
                    >
                      {selected
                        ? "Selected"
                        : "Select"}
                    </Pill>
                  </div>

                  <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                    <span>
                      Amount up to{" "}
                      {currency(lender.maxAmount)}
                    </span>

                    <span>
                      Tenure {lender.tenure}
                    </span>
                  </div>
                </button>
              );
            })}
          </div> */}

          {error && (
            <p className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button
              variant="outline"
              onClick={onBack}
            >
              Back
            </Button>

            <Button
              disabled={
                documentsLoading ||
                selectedLenders.length === 0
              }
              onClick={onContinue}
            >
              {documentsLoading
                ? "Checking documents…"
                : "Continue"}
            </Button>
          </div>
        </Card>

        {/* <Card className="h-fit">
          <p className="text-sm font-semibold text-foreground">
            Loan summary
          </p>

          <dl className="mt-4 space-y-3 text-sm">
            <Row
              label="Amount"
              value={currency(amount)}
            />

            <Row
              label="Tenure"
              value={`${tenure} months`}
            />

            <Row
              label="Purpose"
              value={purpose}
            />

            <Row
              label="Lenders selected"
              value={`${selectedLenders.length} / 5`}
            />
          </dl>

          <Pill
            tone="info"
            className="mt-4"
          >
            Select up to 5 lenders
          </Pill>
        </Card> */}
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