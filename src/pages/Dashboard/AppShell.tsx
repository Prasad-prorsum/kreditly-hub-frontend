// AppShell.tsx
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Role } from "@/StaticData/static-data";
import { OTP_RESEND_SECONDS } from "@/StaticData/static-data";
import { useSession } from "@/Store/session";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { OtpScreen } from "../Login/OtpScreen";
import { Registration } from "@/AxiosService/Apiservice";
import { toast } from "sonner";


export function AppShell({ children }: { children: ReactNode }) {
  const { session, setActiveRole, addRole, signOut } = useSession();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switchTo, setSwitchTo] = useState<Role | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  // OTP state
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);

  if (!session || !session.activeRole) return null;

  const otherRole: Role = session.activeRole === "borrower" ? "lender" : "borrower";

  
const handleSwitchRole = async (role: Role) => {
  if (role === session.activeRole || busy) return;

  setMobileOpen(false);
  setSwitchTo(role);
  setCode("");
  setError(null);
  setBusy(true);
  setSeconds(0);

 
setSendingOtp(true);

try {
  const res = await Registration.sendOtp({
    identifier: session.identifier,
    purpose: "login",
  });

  if (res.status === true) {
    setSeconds(OTP_RESEND_SECONDS);
    toast.success(res.message || "OTP sent successfully");
  } else {
    setError(res.message || "Failed to send OTP");
  }
} catch (err: any) {
  setError(
    err?.response?.data?.message ||
      err?.message ||
      "Failed to send OTP",
  );
} finally {
  setSendingOtp(false);
  setBusy(false);
}
};


  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  const handleOtpVerified = () => {
    if (!switchTo) return;
    if (session.roles.includes(switchTo)) {
      setActiveRole(switchTo);
    } else {
      addRole(switchTo);
    }
    setSwitchTo(null);
    navigate("/app");
  };

const handleVerify = async () => {
  if (!switchTo) return;

  if (!code.trim()) {
    setError("Please enter the OTP.");
    return;
  }

  try {
    setBusy(true);
    setError(null);

    const res = await Registration.verifyOtp({
      identifier: session.identifier,
      otp: code.trim(),
      purpose: "login",
    });

    if (res.status === true) {
      handleOtpVerified();
      toast.success("Role switched successfully");
    } else {
      setError(res.message || "Invalid OTP");
    }
  } catch (err: any) {
    setError(
      err?.response?.data?.message ||
        err?.message ||
        "OTP verification failed",
    );
  } finally {
    setBusy(false);
  }
};

const handleResend = async () => {
  if (!switchTo || seconds > 0 || busy) return;

  try {
    setBusy(true);
    setError(null);

    const res = await Registration.sendOtp({
      identifier: session.identifier,
      purpose: "login",
    });

    if (res.status === true) {
      setCode("");
      setSeconds(OTP_RESEND_SECONDS);
      toast.success(res.message || "OTP resent successfully");
    } else {
      setError(res.message || "Failed to resend OTP");
    }
  } catch (err: any) {
    setError(
      err?.response?.data?.message ||
        err?.message ||
        "Failed to resend OTP",
    );
  } finally {
    setBusy(false);
  }
};


  useEffect(() => {
  if (switchTo === null || seconds <= 0) return;

  const timer = window.setTimeout(() => {
    setSeconds((current) => current - 1);
  }, 1000);

  return () => window.clearTimeout(timer);
}, [switchTo, seconds]);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <Sidebar
        onSwitchRole={handleSwitchRole}
        onSignOut={handleSignOut}
      />

      {/* Mobile Sidebar */}
      <Sidebar
        isMobile
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onSwitchRole={handleSwitchRole}
        onSignOut={handleSignOut}
      />

      <div className="lg:pl-64">
        <Header onMenuOpen={() => setMobileOpen(true)} />
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      {/* OTP Dialog - Using OtpScreen directly */}
      <Dialog open={switchTo !== null} onOpenChange={(v) => !v && setSwitchTo(null)}>
        <DialogContent  className="w-full max-w-md sm:max-w-md">
          <OtpScreen
            identifier={session.identifier}
            code={code}
            onCodeChange={setCode}
            error={error}
            busy={busy}
            seconds={seconds}
            onResend={handleResend}
            onVerify={handleVerify}
            onBack={() => setSwitchTo(null)}
            title={`Switch to ${switchTo ?? ""}`}
            description={`For security, confirm the OTP sent to ${session.identifier} before switching roles. Your existing verified documents carry over.`}
            showStep={false}
            showBack={false}
            showDemoOtp={false}
            showSendingPopup={true}
            sendingOtp={sendingOtp}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}