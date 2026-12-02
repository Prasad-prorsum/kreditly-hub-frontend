
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pill } from "@/CoreComponents/primitives";
import { OTP_CODE } from "@/StaticData/static-data";
import { cn } from "@/Styles/utils";
import { SendingOtpPopup } from "./SendingOtpPopup";

interface OtpScreenProps {
  identifier: string;
  code: string;
  onCodeChange: (value: string) => void;
  error: string | null;
  busy: boolean;
  seconds: number;
  onResend: () => void;
  onVerify: () => void;
  onBack: () => void;
  title?: string;
  description?: string;
  showBack?: boolean;
  showStep?: boolean;
  showDemoOtp?: boolean;

  // Popup settings
  showSendingPopup?: boolean;
  sendingOtp?: boolean;
}

export function OtpScreen({
  identifier,
  code,
  onCodeChange,
  error,
  busy,
  seconds,
  onResend,
  onVerify,
  onBack,
  title = "OTP verification",
  description,
  showBack = true,
  showStep = true,
  showDemoOtp = true,
  showSendingPopup = false,
  sendingOtp = false,
}: OtpScreenProps) {
  return (
    <>

     <SendingOtpPopup
        open={showSendingPopup && sendingOtp}
      />
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Change details
        </button>
      )}

      {showStep && (
        <Pill tone="primary">
          <Sparkles className="h-3.5 w-3.5" />
          Step 2 of 2
        </Pill>
      )}

      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>

      <p className="mt-1.5 text-sm text-muted-foreground">
        {description || (
          <>
            We sent a 6-digit code to{" "}
            <span className="font-medium text-foreground">
              {identifier}
            </span>
          </>
        )}
      </p>

      <div className="mt-6 space-y-4">
        <OtpInput value={code} onChange={onCodeChange} />

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        {showDemoOtp && (
          <p className="text-xs text-muted-foreground">
            Demo OTP: {OTP_CODE}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="sm:flex-1"
            disabled={seconds > 0 || busy}
            onClick={onResend}
          >
            {seconds > 0 ? `Resend in ${seconds}s` : "Resend OTP"}
          </Button>

          <Button
            type="button"
            className="sm:flex-1"
            onClick={onVerify}
            disabled={code.length !== 6 || busy}
          >
            {busy ? "Verifying…" : "Continue"}
          </Button>
        </div>
      </div>

      {/* Visible only during an OTP send/resend request when enabled */}
     
    </>
  );
}

export function OtpInput({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <label
        className="text-sm font-medium text-foreground"
        htmlFor="otp-code"
      >
        6-digit code
      </label>

      <input
        id="otp-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value.replace(/\D/g, "").slice(0, 6),
          )
        }
        placeholder="••••••"
        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-center text-2xl font-semibold tracking-[0.5em] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/25"
      />
    </div>
  );
}
