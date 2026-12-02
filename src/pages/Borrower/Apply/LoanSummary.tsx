import { Card, Pill } from "@/CoreComponents/primitives";
import { currency } from "@/StaticData/static-data";
import { loanPurposes } from "@/StaticData/static-data";


interface LoanSummaryProps {
  amount: number;
  tenure: number;
  purpose: string;
  lenderCount?: number;
  documentCount?: number;
  totalDocuments?: number;
}

export function LoanSummary({
  amount,
  tenure,
  purpose,
  lenderCount,
  documentCount,
  totalDocuments,
}: LoanSummaryProps) {
  
  return (
    <Card className="h-fit">
      <p className="text-sm font-semibold text-foreground">
        Loan summary
      </p>

      <dl className="mt-4 space-y-3 text-sm">
        <Row
          label="Amount"
          value={currency(amount || 0)}
        />

        <Row
          label="Tenure"
          value={`${tenure || 0} months`}
        />

        <Row
          label="Purpose"
          value={loanPurposes.find((p) => p.value === purpose)?.label || purpose}
        />
        

        {lenderCount !== undefined && (
          <Row
            label="Lenders selected"
            value={`${lenderCount} / 5`}
          />
        )}

        {documentCount !== undefined &&
          totalDocuments !== undefined && (
            <Row
              label="Documents"
              value={`${documentCount} / ${totalDocuments}`}
            />
          )}
      </dl>

      {lenderCount !== undefined &&
        documentCount === undefined && (
          <Pill
            tone="info"
            className="mt-4"
          >
            Select up to 5 lenders
          </Pill>
        )}

     {documentCount !== undefined &&
  totalDocuments !== undefined &&
  (documentCount === totalDocuments ? (
    <Pill tone="success" className="mt-4">
      All documents available
    </Pill>
  ) : (
    <Pill tone="info" className="mt-4">
      Complete missing documents ({documentCount}/{totalDocuments})
    </Pill>
  ))}
    </Card>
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