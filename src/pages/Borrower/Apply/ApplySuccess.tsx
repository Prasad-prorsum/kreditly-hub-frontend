import { CheckCircle2 } from "lucide-react";
import { Card } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ApplySuccessProps {
  reference: string | null;
  onApplyAnother: () => void;
}

export function ApplySuccess({
  reference,
  onApplyAnother,
}: ApplySuccessProps) {

  // Keep useNavigate inside the component
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-xl">
      <Card className="text-center">
        <span className="inline-grid h-12 w-12 place-items-center rounded-xl bg-success-soft text-success">
          <CheckCircle2 className="h-6 w-6" />
        </span>

        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Application submitted
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {reference ? `Reference ${reference}. ` : ""}
          Lenders will review your application and respond with their offers.
        </p>

       <div className="mt-6 flex flex-nowrap items-center justify-center gap-3">
  <Button
    className="whitespace-nowrap shrink-0"
    onClick={onApplyAnother}
  >
    Apply for another loan
  </Button>

  <Button
    className="whitespace-nowrap shrink-0"
    onClick={() => navigate("/app/offers")}
  >
    View Applied Loan
  </Button>
</div>

      </Card>
    </div>
  );
}