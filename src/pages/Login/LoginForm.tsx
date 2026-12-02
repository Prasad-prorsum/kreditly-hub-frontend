import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "./BrandPanel";
import type { Mode } from "./BrandPanel";

interface LoginFormProps {
  identifier: string;
  onIdentifierChange: (value: string) => void;
  error: string | null;
  busy: boolean;
  onSendOtp: () => void;
  onSwitchToRecover: () => void;
  onSwitchMode: (mode: Mode) => void;
}

export function LoginForm({
  identifier,
  onIdentifierChange,
  error,
  busy,
  onSendOtp,
  onSwitchToRecover,
  onSwitchMode,
}: LoginFormProps) {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Enter your registered phone number or email to receive a one-time password.
      </p>
      <div className="mt-6 space-y-4">
        <Field
          id="identifier"
          label="Phone number or email"
          value={identifier}
          onChange={(e) => onIdentifierChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSendOtp()}
          placeholder="9876543210 or you@company.com"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button className="w-full" onClick={onSendOtp} disabled={busy}>
          {busy ? "Sending OTP…" : "Continue"}
        </Button>
        <button
          onClick={onSwitchToRecover}
          className="inline-flex items-center gap-1.5 text-sm text-primary transition-colors hover:underline"
        >
          <KeyRound className="h-3.5 w-3.5" /> Forgot your email or mobile number?
        </button>
        <p className="pt-2 text-sm text-muted-foreground">
          New to Kreditly?{" "}
          <button
            onClick={() => onSwitchMode("register")}
            className="font-medium text-primary hover:underline"
          >
            Create an account
          </button>
        </p>
      </div>
    </>
  );
}