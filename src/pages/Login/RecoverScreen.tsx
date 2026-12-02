 
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "./BrandPanel";
 
interface RecoverScreenProps {
  aadhaarNumber: string;
  onAadhaarChange: (value: string) => void;
  panNumber: string;
  onPanChange: (value: string) => void;
  error: string | null;
  recoverMsg: string | null;
  busy: boolean;
  onRecover: () => void;
  onBack: () => void;
  onSwitchToRegister: () => void;
}
 
export function RecoverScreen({
  aadhaarNumber,
  onAadhaarChange,
  panNumber,
  onPanChange,
  error,
  recoverMsg,
  busy,
  onRecover,
  onBack,
  onSwitchToRegister,
}: RecoverScreenProps) {
  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </button>
 
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Find your account
      </h1>
 
      <p className="mt-1.5 text-sm text-muted-foreground">
        Enter your Aadhaar and PAN details to recover your account.
      </p>
 
      <div className="mt-6 space-y-4">
        <Field
          id="aadhaarNumber"
          label="Aadhaar Number"
          value={aadhaarNumber}
          onChange={(e) => onAadhaarChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !busy) onRecover();
          }}
          placeholder="XXXX XXXX XXXX"
        />
 
        <Field
          id="panNumber"
          label="PAN Card Number"
          value={panNumber}
          onChange={(e) =>
            onPanChange(e.target.value.toUpperCase())
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" && !busy) onRecover();
          }}
          placeholder="ABCDE1234H"
        />
 
        {error && (
          <p className="text-sm text-destructive">
            {error}
          </p>
        )}
 
        {recoverMsg && (
          <p className="rounded-xl bg-success-soft px-3 py-2 text-sm text-success">
            {recoverMsg}
          </p>
        )}
 
        <Button
          type="button"
          className="w-full"
          onClick={onRecover}
          disabled={busy}
        >
          {busy ? "Searching..." : "Send my details"}
        </Button>
 
        <p className="text-sm text-muted-foreground">
          Can't recover your account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-medium text-primary hover:underline"
          >
            Register a new account
          </button>
        </p>
      </div>
    </>
  );
}
 