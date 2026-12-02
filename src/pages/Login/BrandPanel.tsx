import { BadgeCheck, ShieldCheck } from "lucide-react";
import { cn } from "@/Styles/utils";

export type Mode = "login" | "register";
export type Step = "form" | "otp" | "recover";

export function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-foreground/10 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-accent/25 blur-3xl"
      />
      <div className="relative">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-foreground/15 text-sm font-bold">
            K
          </span>
          <span className="text-lg font-semibold tracking-tight">Kreditly</span>
        </div>
      </div>

      <div className="relative max-w-md">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium">
          <ShieldCheck className="h-3.5 w-3.5" /> Secure platform login
        </span>
        <h2 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight">
          One verified identity for borrowing and lending.
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">
          After OTP verification we check your role ID. New here? Register in under a minute and pick
          how you want to use Kreditly.
        </p>
        <ul className="mt-8 space-y-3 text-sm text-primary-foreground/90">
          {[
            "Passwordless OTP sign-in on phone or email",
            "Switch between borrower and lender anytime",
            "RBI-aligned KYC with audit-logged access",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-primary-foreground/70">
        256-bit encryption · RBI-aligned KYC · Audit logged
      </p>
    </div>
  );
}




const inputClass =
  "w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/25";

export function Field({
  id,
  label,
  ...rest
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input id={id} className={inputClass} {...rest} />
    </div>
  );
}