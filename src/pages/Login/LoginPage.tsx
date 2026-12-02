import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { Lock } from "lucide-react";

import { useSession } from "@/Store/session";

import { OTP_RESEND_SECONDS } from "@/StaticData/static-data";

import { Logo } from "@/CoreComponents/primitives";

import { BrandPanel } from "./BrandPanel";

import { ModeToggle } from "./ModeToggle";

import { LoginForm } from "./LoginForm";

import { RegisterForm } from "./RegisterForm";

import { OtpScreen } from "./OtpScreen";

import { RecoverScreen } from "./RecoverScreen";

import type { Mode, Step } from "./BrandPanel";

import { RoleSelection } from "./RoleSelection";

import { api } from "@/AxiosService/api";

import type { Role } from "@/StaticData/static-data";

import { toast } from "sonner";

import { Registration } from "@/AxiosService/Apiservice";

import {
  isValidIdentifier,
  isValidPhoneNumber,
  isValidGmail,
  validationMessages,
} from "@/CoreComponents/validation";

function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");

  const [step, setStep] = useState<Step>("form");

  const [identifier, setIdentifier] = useState("");

  const [fullName, setFullName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [recoverValue, setRecoverValue] = useState("");

  const [recoverMsg, setRecoverMsg] = useState<string | null>(null);

  const [code, setCode] = useState("");

  const [error, setError] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);

  const [seconds, setSeconds] = useState(OTP_RESEND_SECONDS);

  const { signIn } = useSession();

  const navigate = useNavigate();

  const [showRoleSelection, setShowRoleSelection] = useState(false);

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const [roleLoading, setRoleLoading] = useState(false);

  const [pendingRoleUser, setPendingRoleUser] = useState<{
    userId: string;

    token: string;
  } | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  /*

   * -------------------------------------------------------

   * LOGIN RESPONSE DATA

   *

   * The login API already returns:

   *

   * activeRoleId

   * roleId

   * roleName

   * roles

   * borrower

   * lender

   * needsRoleSelection

   *

   * We keep this data until OTP verification is completed.

   * -------------------------------------------------------

   */

  const [loginData, setLoginData] = useState<any | null>(null);

  useEffect(() => {
    document.title = "Login or register — Kreditly";
  }, []);

  useEffect(() => {
    if (step !== "otp" || seconds <= 0) {
      return;
    }

    const t = setTimeout(() => {
      setSeconds((s) => s - 1);
    }, 1000);

    return () => clearTimeout(t);
  }, [step, seconds]);

  const switchMode = (next: Mode) => {
    setMode(next);

    setStep("form");

    setError(null);

    setCode("");

    /*

     * Clear previous login response when

     * changing between login/register.

     */

    setLoginData(null);
  };

  // ============================

  // SEND OTP

  // ============================

  const startOtp = async (to: string) => {
    try {
      setBusy(true);
        setSendingOtp(true);


      setError(null);

      const response = await Registration.sendOtp(to);

      console.log(
        "OTP response ====>",

        response,
      );

      if (response.status === true) {
        toast.success(response.message);

        setIdentifier(to);

        setSeconds(OTP_RESEND_SECONDS);

        setCode("");

        setStep("otp");
      } else {
        toast.error(response.message);

        setError(response.message);
      }
    } catch (error: any) {
      console.log(
        "OTP error ====>",

        error,
      );

      setError(error.message || "Failed to send OTP");

      toast.error(error.message || "Failed to send OTP");
    } finally {
      setBusy(false);
        setSendingOtp(false);

    }
  };

  // ============================

  // LOGIN OTP

  // ============================

  // const sendLoginOtp = () => {

  //   if (!identifier.trim()) {

  //     setError(

  //       "Enter your phone number or email."

  //     );

  //     return;

  //   }

  //   void startOtp(

  //     identifier.trim()

  //   );

  // };

  // ============================

  // REGISTER

  // ============================

  const register = async () => {
    if (!isValidGmail(email) || !isValidPhoneNumber(phone)) {
      setError(validationMessages.invalidDetails);

      return;
    }

    try {
      const data = {
        fullName: fullName.trim(),

        email: email.trim(),

        phone: phone.trim(),

        password: "Kreditly@123",

        entity: "individual",

        role: "No Role",
      };

      setBusy(true);

      setError(null);

      const response = await Registration.register(data);

      if (response.status === true) {
        toast.success(response.message);

        // Registration successful

        // Now send OTP

        // if you want to send the OTP to mobile use phone.trim()

        await startOtp(email.trim());
      } else {
        toast.error(response.message);

        setError(response.message);
      }
    } catch (error: any) {
      console.log("Register API error ====>", error);

      setError(error.message || "Registration failed");

      toast.error(error.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  // ============================

  // REGISTER FORM VALIDATION

  // ============================

  const sendRegisterOtp = async () => {
    if (!fullName.trim()) {
      setError("Enter your full name.");

      return;
    }

    if (!isValidGmail(email) || !isValidPhoneNumber(phone)) {
      setError("Enter valid details");

      return; // Registration API will NOT be called
    }

    setError(null);

    await register();
  };

  // ============================

  // VERIFY OTP

  // ============================

  const verify = async () => {
    try {
      setBusy(true);

      setError(null);

      const res = await Registration.verifyOtp({
        identifier: identifier.trim(),

        otp: code,

        purpose: mode === "register" ? "registration" : "login",
      });

      console.log(
        "Verify OTP response ====>",

        res,
      );

      if (res.status !== true) {
        setError(res.message || "OTP verification failed");

        toast.error(res.message || "OTP verification failed");

        return;
      }

      const userData = res.data || {};

      console.log(
        "Verified user data ====>",

        userData,
      );

      // ---------------------------------------------

      // USER ID

      // ---------------------------------------------

      const userId = userData.userId || userData.user_id || userData.id || "";

      if (!userId) {
        toast.error("User ID was not returned by the server");

        setError("User ID was not returned by the server");

        return;
      }

      // ---------------------------------------------

      // ROLE ID

      //

      // IMPORTANT:

      //

      // Login API returns activeRoleId.

      // Verify API returns roleId.

      //

      // Prefer activeRoleId from login response.

      // ---------------------------------------------

      const rawRoleId =
        loginData?.activeRoleId ??
        loginData?.roleId ??
        userData.roleId ??
        userData.role_id ??
        null;

      let roleId: number | null = null;

      if (typeof rawRoleId === "number" && !Number.isNaN(rawRoleId)) {
        roleId = rawRoleId;
      } else if (typeof rawRoleId === "string" && rawRoleId.trim() !== "") {
        const parsedRoleId = Number(rawRoleId);

        if (!Number.isNaN(parsedRoleId)) {
          roleId = parsedRoleId;
        }
      }

      // ---------------------------------------------

      // ACCESS TOKEN

      // ---------------------------------------------

      const token =
        userData.accessToken || userData.access_token || userData.token || "";

      // =================================================

      // ACTIVE ROLE

      //

      // IMPORTANT:

      //

      // The login API response contains the actual

      // active role:

      //

      // roleName: "borrower"

      //

      // But OTP verify currently returns:

      //

      // role: "No Role"

      //

      // Therefore use loginData first.

      // =================================================

      const loginRole =
        loginData?.roleName === "borrower" || loginData?.roleName === "lender"
          ? loginData.roleName
          : null;

      const verifyRole =
        userData.role === "borrower" || userData.role === "lender"
          ? userData.role
          : null;

      const verifyActiveRole =
        userData.activeRole === "borrower" || userData.activeRole === "lender"
          ? userData.activeRole
          : null;

      const role: Role | null =
        loginRole || verifyActiveRole || verifyRole || null;

      // =================================================

      // NO ACTIVE ROLE

      //

      // New user OR user has no active role.

      //

      // Do NOT automatically assign borrower.

      // =================================================

      if (roleId === null) {
        console.log("No active role found. Opening RoleSelection.");

        toast.success("OTP verified successfully");

        setPendingRoleUser({
          userId,

          token,
        });

        setSelectedRole(null);

        setShowRoleSelection(true);

        return;
      }

      // =================================================

      // EXISTING USER

      //

      // Active role exists.

      // Create session and continue.

      // =================================================

      // ---------------------------------------------

      // ROLES

      //

      // Prefer roles from login response because

      // login response is the source containing

      // complete role information.

      // ---------------------------------------------

      const loginRoles: Role[] = Array.isArray(loginData?.roles)
        ? loginData.roles.filter(
            (item: unknown): item is Role =>
              item === "borrower" || item === "lender",
          )
        : [];

      const verifyRoles: Role[] = Array.isArray(userData.roles)
        ? userData.roles.filter(
            (item: unknown): item is Role =>
              item === "borrower" || item === "lender",
          )
        : [];

      let roles: Role[] = [];

      if (loginRoles.length > 0) {
        roles = loginRoles;
      } else if (verifyRoles.length > 0) {
        roles = verifyRoles;
      } else if (role) {
        /*

         * Your current login response has:

         *

         * roles: null

         * roleName: "borrower"

         *

         * Therefore fallback to the active role.

         */

        roles = [role];
      }

      console.log(
        "Final login session role information ====>",

        {
          userId,

          roleId,

          role,

          roles,

          loginRole: loginData?.roleName,

          activeRoleId: loginData?.activeRoleId,
        },
      );

      // ---------------------------------------------

      // CREATE SESSION

      // ---------------------------------------------

      signIn({
        identifier: identifier.trim(),

        userId,

        /*

         * Active role ID from login API.

         */

        roleId,

        /*

         * Active role name from login API.

         */

        role: role || undefined,

        /*

         * Complete roles if backend sends them.

         * Otherwise [activeRole].

         */

        roles,

        /*

         * Current active role.

         */

        activeRole: role || undefined,

        /*

         * Explicit role name for SessionProvider.

         */

        roleName: role || undefined,

        /*

         * Explicit active role ID for SessionProvider.

         */

        activeRoleId: roleId,

        accessToken: token,
      });

      toast.success("Login successful");

      navigate("/app");
    } catch (error: any) {
      console.log(
        "Verify OTP API error ====>",

        error,
      );

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "OTP verification failed";

      setError(message);

      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  // ============================

  // RECOVER

  // ============================

  const [aadhaarNumber, setAadhaarNumber] = useState("");

  const [panNumber, setPanNumber] = useState("");

  const recover = async () => {
    setError(null);

    setRecoverMsg(null);

    const aadhaar = aadhaarNumber.trim();

    const pan = panNumber.trim().toUpperCase();

    if (!aadhaar || !pan) {
      setError("Please enter both Aadhaar and PAN numbers.");

      return;
    }

    try {
      setBusy(true);

      const res = await Registration.recoverIdentifier({
        aadhaarNumber: aadhaar,

        panNumber: pan,
      });

      if (res.status) {
        setRecoverMsg(
          `${res.message}${res.data?.email ? ` (${res.data.email})` : ""}`,
        );
      } else {
        setError(res.message || "Unable to recover your account.");
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Recovery failed");
    } finally {
      setBusy(false);
    }
  };

  // ============================

  // LOGIN

  // ============================

  const login = async () => {
    const value = identifier.trim();

    // Step 1: Validate phone number or Gmail before API call

    if (!isValidIdentifier(value)) {
      setError("Please enter a valid 10-digit mobile number or Gmail address.");

      return; // Stop here; API will NOT be called
    }

    // Step 2: Clear previous errors

    setError(null);

    try {
      setBusy(true);

      setSendingOtp(true);

      const data = {
        identifier: value,

        purpose: "login",
      };

      // Step 3: API is called only when validation passes

      const response = await Registration.login(data);

      console.log("Login response ====>", response);

      if (response.status === true) {
        setLoginData(response.data || null);

        toast.success(response.message || "OTP sent successfully");

        setSeconds(OTP_RESEND_SECONDS);

        setCode("");

        setStep("otp");
      } else {
        toast.error(response.message || "Failed to send OTP");

        setError(response.message || "Failed to send OTP");
      }
    } catch (error: any) {
      console.log("Login error ====>", error);

      setError(error.message || "Login failed");

      toast.error(error.message || "Login failed");
    } finally {
      setBusy(false);
      setSendingOtp(false);
    }
  };

  // ============================

  // CREATE ROLE

  // ============================

  const handleRoleConfirm = async () => {
    if (!selectedRole) {
      toast.error("Please select a role");

      return;
    }

    if (!pendingRoleUser?.userId) {
      toast.error("User information is missing");

      return;
    }

    try {
      setRoleLoading(true);

      setError(null);

      const response = await Registration.createRole(
        pendingRoleUser.userId,

        selectedRole,
      );

      console.log(
        "Create Role response ====>",

        response,
      );

      // ---------------------------------------------

      // BACKEND RESPONSE

      // ---------------------------------------------

      if (!response.status) {
        toast.error(response.message || "Failed to create role");

        setError(response.message || "Failed to create role");

        return;
      }

      const roleData = response.data || {};

      console.log(
        "Role data ====>",

        roleData,
      );

      // ---------------------------------------------

      // USER ID

      // ---------------------------------------------

      const createdUserId =
        roleData.userId || roleData.user_id || pendingRoleUser.userId;

      // ---------------------------------------------

      // ACTIVE ROLE ID

      //

      // Backend returns:

      // activeRoleId

      // ---------------------------------------------

      const activeRoleId =
        typeof roleData.activeRoleId === "number"
          ? roleData.activeRoleId
          : roleData.activeRoleId
            ? Number(roleData.activeRoleId)
            : null;

      // ---------------------------------------------

      // ACTIVE ROLE NAME

      //

      // Backend returns:

      // activeRoleName

      // ---------------------------------------------

      const activeRoleName: Role | null =
        roleData.activeRoleName === "borrower"
          ? "borrower"
          : roleData.activeRoleName === "lender"
            ? "lender"
            : selectedRole;

      // ---------------------------------------------

      // VALIDATE ACTIVE ROLE

      // ---------------------------------------------

      if (activeRoleId === null || Number.isNaN(activeRoleId)) {
        toast.error("Active role ID was not returned by the server");

        setError("Active role ID was not returned by the server");

        return;
      }

      // ---------------------------------------------

      // GET ROLES FROM BACKEND

      // ---------------------------------------------

      const sessionRoles: Role[] = Array.isArray(roleData.roles)
        ? roleData.roles

            .map((item: any) => item.roleName || item.name || item.role)

            .filter(
              (item: unknown): item is Role =>
                item === "borrower" || item === "lender",
            )
        : [];

      // If backend didn't return the roles array,

      // keep the selected/active role.

      const finalRoles: Role[] =
        sessionRoles.length > 0 ? sessionRoles : [activeRoleName];

      console.log(
        "Final session role information ====>",

        {
          userId: createdUserId,

          activeRoleId,

          activeRoleName,

          roles: finalRoles,
        },
      );

      // ---------------------------------------------

      // CREATE SESSION

      // ---------------------------------------------

      signIn({
        identifier: identifier.trim(),

        userId: createdUserId,

        roleId: activeRoleId,

        role: activeRoleName,

        roles: finalRoles,

        activeRole: activeRoleName,

        /*

         * Keep roleName and activeRoleId explicit

         * for SessionProvider.

         */

        roleName: activeRoleName,

        activeRoleId: activeRoleId,

        accessToken: pendingRoleUser.token,
      });

      // ---------------------------------------------

      // CLOSE ROLE POPUP

      // ---------------------------------------------

      setShowRoleSelection(false);

      setSelectedRole(null);

      setPendingRoleUser(null);

      // ---------------------------------------------

      // SUCCESS

      // ---------------------------------------------

      toast.success("Role selected successfully");

      navigate("/app");
    } catch (error: any) {
      console.error(
        "Create Role API error ====>",

        error,
      );

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create role";

      setError(message);

      toast.error(message);
    } finally {
      setRoleLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <BrandPanel />

      <div className="flex items-center justify-center bg-muted/40 px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <div className="surface-card p-6 sm:p-8">
            {step === "form" && (
              <>
                <ModeToggle mode={mode} onSwitch={switchMode} />

                {mode === "login" ? (
                  <LoginForm
                    identifier={identifier}
                    onIdentifierChange={setIdentifier}
                    error={error}
                    busy={busy}
                    onSendOtp={login}
                    onSwitchToRecover={() => {
                      setStep("recover");

                      setError(null);

                      setRecoverMsg(null);

                      setRecoverValue(identifier);
                    }}
                    onSwitchMode={switchMode}
                  />
                ) : (
                  <RegisterForm
                    fullName={fullName}
                    onFullNameChange={setFullName}
                    email={email}
                    onEmailChange={setEmail}
                    phone={phone}
                    onPhoneChange={setPhone}
                    error={error}
                    busy={busy}
                    onRegister={sendRegisterOtp}
                    onSwitchMode={switchMode}
                  />
                )}
              </>
            )}

            {step === "otp" && (
             <OtpScreen
  identifier={identifier}
  code={code}
  onCodeChange={setCode}
  error={error}
  busy={busy}
  seconds={seconds}
  onResend={() => {
    if (mode === "login") {
      void login();
    } else {
      void startOtp(identifier);
    }
  }}
  onVerify={verify}
  onBack={() => {
    setStep("form");
    setError(null);
  }}
  showDemoOtp={false}
  showSendingPopup={true}
  sendingOtp={sendingOtp}
/>
            )}

            {step === "recover" && (
              <RecoverScreen
                aadhaarNumber={aadhaarNumber}
                onAadhaarChange={setAadhaarNumber}
                panNumber={panNumber}
                onPanChange={setPanNumber}
                error={error}
                recoverMsg={recoverMsg}
                busy={busy}
                onRecover={recover}
                onBack={() => {
                  setStep("form");

                  setError(null);

                  setRecoverMsg(null);
                }}
                onSwitchToRegister={() => switchMode("register")}
              />
            )}
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            Your details are encrypted and audit logged.
          </p>
        </div>
      </div>

      <RoleSelection
        open={showRoleSelection}
        identifier={identifier}
        selectedRole={selectedRole}
        onRoleSelect={setSelectedRole}
        onConfirm={handleRoleConfirm}
        isLoading={roleLoading}
      />
    </div>
  );
}

export default LoginPage;
