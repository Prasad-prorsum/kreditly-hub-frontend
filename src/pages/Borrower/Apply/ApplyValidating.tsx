import { Loader2 } from "lucide-react";
import { Card } from "@/CoreComponents/primitives";

export function ApplyValidating() {
  return (
    <div className="mx-auto max-w-xl">
      <Card className="text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />

        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Finding the best lenders
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          We're validating your profile and checking
          lenders that match your requirements.
        </p>
      </Card>
    </div>
  );
}