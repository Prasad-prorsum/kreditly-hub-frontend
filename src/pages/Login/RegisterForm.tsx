import { Button } from "@/components/ui/button";
import { Field } from"./BrandPanel";
import type { Mode } from "./BrandPanel";

import {
  isValidFullname,
  isValidGmail,
  isValidPhoneNumber,
  validationMessages,
} from "@/CoreComponents/validation";

interface RegisterFormProps {
  fullName: string;
  onFullNameChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  phone: string;
  onPhoneChange: (value: string) => void;
  error: string | null;
  busy: boolean;
  onRegister: () => void;
  onSwitchMode: (mode: Mode) => void;
}

export function RegisterForm({
  fullName,
  onFullNameChange,
  email,
  onEmailChange,
  phone,
  onPhoneChange,
  error,
  busy,
  onRegister,
  onSwitchMode,
}: RegisterFormProps) {



  const isFormValid =
    isValidFullname(fullName) &&
    isValidGmail(email) &&
    isValidPhoneNumber(phone);

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Create your account
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Register once — choose borrower or lender right after verification.
      </p>
      <div className="mt-6 space-y-4">
        
        <Field
          id="fullName"
          label="Full name"
          value={fullName}
          onChange={(e) => onFullNameChange(e.target.value)}
          placeholder="Ananya Sharma"
        />
        {fullName.trim() !== "" && !isValidFullname(fullName) && (
<p className="text-sm text-red-500">
{validationMessages.invalidFullname}
</p>
)}
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="you@company.com"
        />
        {email.trim() !== "" && !isValidGmail(email) && (
<p className="text-sm text-red-500">
{validationMessages.invalidEmail}</p>
)}
        <Field
          id="phone"
          label="Mobile number"
          inputMode="numeric"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value.slice(0, 10))}
          onKeyDown={(e) => e.key === "Enter" && onRegister()}
          placeholder="9876543210"
        />
  {phone.trim() !== "" && !isValidPhoneNumber(phone) && (
<p className="text-sm text-red-500">
{validationMessages.invalidPhone}</p>
)}

        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button className="w-full" onClick={onRegister} disabled={!isFormValid || busy}>
          {busy ? "Creating account…" : "Register & verify"}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          By registering you agree to Kreditly's terms and KYC verification policy.
        </p>
        <p className="pt-1 text-sm text-muted-foreground">
          Already have an account?{" "}
          <button
            onClick={() => onSwitchMode("login")}
            className="font-medium text-primary hover:underline"
          >
            Login instead
          </button>
        </p>
      </div>
    </>
  );
}