// pages/PaymentPage.tsx

import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  HelpCircle,
  Shield,
  Lock,
  Building2,
  CreditCard,
  Loader2,
} from "lucide-react";

import PaymentGatewayPage from "@/pages/Repayments/PaymentGatewayPage";
import { OTP_RESEND_SECONDS } from "@/StaticData/static-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/CoreComponents/primitives";
import { OtpScreen } from "../Login/OtpScreen";

import {
  Payments,
  Registration,
} from "@/AxiosService/Apiservice";
import { Payment } from "@/AxiosService/services/payment.service";
import { useSession } from "@/Store/session";
import { toast } from "sonner";

function PaymentPage() {
  const navigate = useNavigate();
  const session=useSession();

  const { loanId } = useParams();

  const location = useLocation();
   const { userId } = useSession();

  /*
   * repaymentId MUST come from the repayment record.
   *
   * Example navigation:
   *
   * navigate(`/app/payment/${loanId}`, {
   *   state: {
   *     amount: repayment.amount,
   *     repaymentId: repayment.repaymentId,
   *     loanNumber: repayment.loanNumber,
   *   },
   * });
   */

  
  const repaymentId =
    location.state?.repaymentId || "";

  const amount =
    Number(location.state?.amount || 0);

  const initialLoanNumber =
    location.state?.loanNumber ||
    loanId ||
    "";

  const [loanNumber, setLoanNumber] =
    useState(initialLoanNumber);

  const [mobileNumber, setMobileNumber] =
    useState("");

  const [step, setStep] = useState<
    "details" | "otp" | "confirm"
  >("details");

  const [error, setError] = useState("");

  // OTP
  const [otpCode, setOtpCode] =
    useState("");

  const [otpError, setOtpError] =
    useState<string | null>(null);

  const [otpBusy, setOtpBusy] =
    useState(false);

  const [otpSeconds, setOtpSeconds] =
    useState(0);

  // Payment
  const [paymentId, setPaymentId] =
    useState("");

  const [paymentLoading, setPaymentLoading] =
    useState(false);

  const [paymentStatus, setPaymentStatus] =
    useState("");


    useEffect(() => {
  if (step !== "otp" || otpSeconds <= 0) {
    return;
  }

  const timer = setTimeout(() => {
    setOtpSeconds((seconds) => seconds - 1);
  }, 1000);

  return () => clearTimeout(timer);
}, [step, otpSeconds]);



  // =====================================================
  // ERROR HELPER
  // =====================================================

  const getErrorMessage = (
    error: any,
    fallback: string
  ) => {
    return (
      error?.response?.data?.message ||
      error?.data?.message ||
      error?.message ||
      fallback
    );
  };

  // =====================================================
  // CHECK PAYMENT DETAILS + VALIDATE PAYMENT + SEND OTP
  // =====================================================

 const handleContinue = async () => {
  if (!loanNumber.trim()) {
    setError("Please enter your loan number");
    return;
  }

  if (!/^\d{10}$/.test(mobileNumber.trim())) {
    setError("Please enter a valid 10-digit mobile number");
    return;
  }

  if (!repaymentId) {
    setError(
      "Repayment information is missing. Please start the payment from the repayments page."
    );
    return;
  }

  if (!amount || amount <= 0) {
    setError("Invalid repayment amount");
    return;
  }

  if (!userId) {
    setError("User session is missing. Please login again.");
    return;
  }

  try {
    setError("");
    setOtpError(null);
    setOtpBusy(true);

    // 1. Validate payment
    const validateData = {
      loanNumber: loanNumber.trim(),
      mobileNumber: mobileNumber.trim(),
      amount,
      repaymentId,
    };

    console.log("Validate payment request ====>", validateData);

    const response = await Payment.validatePayment(
      validateData,
      userId
    );

    console.log("Validate payment response ====>", response);

    if (!response) {
      setError("Payment validation failed");
      return;
    }

    // Handle either a direct response or a response.data object.
    const validatedData = response.data ?? response;

    if (validatedData.loanNumber) {
      setLoanNumber(validatedData.loanNumber);
    }

    // 2. Send OTP using the same API call as LoginPage
    const otpResponse = await Registration.sendOtp(
      mobileNumber.trim()
    );

    console.log("Payment OTP response ====>", otpResponse);

    if (otpResponse.status !== true) {
      setError(otpResponse.message || "Failed to send OTP");
      return;
    }

    // 3. Move to OTP screen
    setOtpCode("");
    setOtpError(null);
    setOtpSeconds(OTP_RESEND_SECONDS);
    setStep("otp");

    toast.success(otpResponse.message || "OTP sent successfully");
  } catch (error: any) {
    console.error("Payment validation / OTP error ====>", error);

    setError(
      getErrorMessage(error, "Unable to validate payment")
    );
  } finally {
    setOtpBusy(false);
  }
};

  // =====================================================
  // VERIFY OTP
  // =====================================================

  const handleVerify = async () => {
  if (!otpCode.trim()) {
    setOtpError("Please enter the OTP");
    return;
  }

  if (!/^\d{6}$/.test(otpCode.trim())) {
    setOtpError("Please enter a valid 6-digit OTP");
    return;
  }

  try {
    setOtpBusy(true);
    setOtpError(null);

    const verifyData = {
      identifier: mobileNumber.trim(),
      otp: otpCode.trim(),
      purpose: "registration",
    };

    console.log("Verify payment OTP request ====>", verifyData);

    const otpResponse = await Registration.verifyOtp(verifyData);

    console.log(
      "Payment OTP verification response ====>",
      otpResponse
    );

    if (otpResponse.status !== true) {
      setOtpError(otpResponse.message || "Invalid OTP");
      return;
    }

    toast.success(otpResponse.message || "OTP verified successfully");

    setStep("confirm");
  } catch (error: any) {
    console.error("OTP verification error ====>", error);

    console.log(
      "Validation errors ====>",
      JSON.stringify(
        error?.data?.errors ??
        error?.response?.data?.errors ??
        error?.originalError?.response?.data?.errors,
        null,
        2
      )
    );

    setOtpError(
      getErrorMessage(error, "OTP verification failed")
    );
  } finally {
    setOtpBusy(false);
  }
};

  // =====================================================
  // RESEND OTP
  // =====================================================

 const handleResend = async () => {
  try {
    setOtpBusy(true);
    setOtpError(null);

    const response = await Registration.sendOtp(
      mobileNumber.trim()
    );

    console.log("Resend OTP response ====>", response);

    if (response.status === true) {
      setOtpSeconds(OTP_RESEND_SECONDS);
      setOtpCode("");
      toast.success(response.message || "OTP resent successfully");
    } else {
      setOtpError(response.message || "Failed to resend OTP");
    }
  } catch (error: any) {
    console.error("Resend OTP error ====>", error);

    setOtpError(
      getErrorMessage(error, "Failed to resend OTP")
    );
  } finally {
    setOtpBusy(false);
  }
};
// =====================================================
// POLL PAYMENT STATUS
// =====================================================
const pollPaymentStatus = async (
  currentPaymentId: string
) => {
  const maxAttempts = 10;
  const interval = 2000;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await Payment.getPaymentStatus(
        currentPaymentId,
        userId
      );

      console.log(
        `Payment status attempt ${attempt} ====>`,
        response
      );

      // Support both direct response and response.data
      const paymentData = response?.data ?? response;

      if (!paymentData?.paymentId) {
        throw new Error(
          paymentData?.message || "Unable to check payment status"
        );
      }

      const status = String(
        paymentData.status || ""
      ).toUpperCase();

      console.log("Current payment status:", status);

      if (status === "SUCCESS") {
        return paymentData;
      }

      if (
        ["FAILED", "FAILURE", "CANCELLED"].includes(status)
      ) {
        throw new Error(
          paymentData.message || `Payment ${status.toLowerCase()}`
        );
      }

      // Continue polling while payment is pending
      if (attempt < maxAttempts) {
        await new Promise((resolve) =>
          setTimeout(resolve, interval)
        );
      }
    } catch (error) {
      console.error(
        `Payment status check attempt ${attempt} failed:`,
        error
      );

      // Stop immediately for a confirmed failure
      if (
        error instanceof Error &&
        /payment (failed|failure|cancelled)/i.test(error.message)
      ) {
        throw error;
      }

      if (attempt === maxAttempts) {
        throw error;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, interval)
      );
    }
  }

  throw new Error("Payment status check timed out");
};
// =====================================================
// PAY NOW
// =====================================================

const handleConfirmPayment = async () => {
  if (!repaymentId) {
    setError("Repayment information is missing");
    return;
  }

  if (!userId) {
    setError("User session is missing. Please login again.");
    return;
  }

  try {
    setPaymentLoading(true);
    setError("");
    setPaymentStatus("");

    // 1. INITIATE PAYMENT
    const initiateResponse = await Payment.initiatePayment(
      repaymentId,
      userId
    );

    console.log(
      "Initiate payment response ====>",
      initiateResponse
    );

    if (!initiateResponse?.paymentId) {
      throw new Error("Payment ID was not returned by the server");
    }

    const initiatedPaymentId = initiateResponse.paymentId;

    setPaymentId(initiatedPaymentId);

    // 2. NAVIGATE TO PAYMENT GATEWAY

    navigate("/app/payment-gateway", {
      state: {
        loanId: loanId || loanNumber,
        loanNumber,
        repaymentId,
        paymentId: initiatedPaymentId,
        transactionId: initiateResponse.transactionId || "",
        amount: Number(initiateResponse.amount || amount),
        paidBy: session.username || userId,
        mobileNumber,
      },
    });

  } catch (error: any) {
    console.error("Payment initiation error ====>", error);

    setError(
      getErrorMessage(
        error,
        "Unable to initiate payment. Please try again."
      )
    );
  } finally {
    setPaymentLoading(false);
  }
};

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="max-w-3xl mx-auto">

      <Button
        variant="ghost"
        onClick={() =>
          navigate("/app/repayments")
        }
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to repayments
      </Button>

      <div className="grid gap-6 md:grid-cols-3">

        {/* MAIN CONTENT */}
        <div className="md:col-span-2 space-y-4">

          <div className="bg-card border rounded-lg p-6">

            <h1 className="text-2xl font-semibold tracking-tight">
              Make a Payment
            </h1>

            <p className="text-sm text-muted-foreground mt-1">
              {step === "details" &&
                "Enter your loan information"}

              {step === "otp" &&
                "Verify your identity"}

              {step === "confirm" &&
                "Review and complete payment"}
            </p>

          </div>

          {/* ================================================= */}
          {/* DETAILS */}
          {/* ================================================= */}

          {step === "details" && (
            <div className="bg-card border rounded-lg p-6">

              <h2 className="text-sm font-semibold text-foreground mb-4">
                Enter Loan Details
              </h2>

              <p className="text-xs text-muted-foreground mb-4">
                Please enter your loan number and registered
                mobile number
              </p>

              <div className="space-y-4">

                <div>
                  <Label htmlFor="loanNumber">
                    Loan Number
                  </Label>

                  <Input
                    id="loanNumber"
                    value={loanNumber}
                    onChange={(e) =>
                      setLoanNumber(
                        e.target.value
                      )
                    }
                    placeholder="Enter your loan number"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="mobileNumber">
                    Registered Mobile Number
                  </Label>

                  <Input
                    id="mobileNumber"
                    value={mobileNumber}
                    onChange={(e) =>
                      setMobileNumber(
                        e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10)
                      )
                    }
                    placeholder="10-digit mobile number"
                    className="mt-1.5"
                    maxLength={10}
                  />
                </div>

                {error && (
                  <p className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <div className="flex items-start gap-2 p-3 bg-muted/30 rounded-lg">

                  <HelpCircle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />

                  <p className="text-xs text-muted-foreground">
                    Where can I find my loan number?
                    <br />

                    <span className="text-foreground">
                      You can find it on your First Payment
                      Letter or loan agreement.
                    </span>
                  </p>

                </div>

                <Button
                  className="w-full"
                  onClick={handleContinue}
                  disabled={otpBusy}
                >
                  {otpBusy
                    ? "Validating..."
                    : "Continue →"}
                </Button>

              </div>
            </div>
          )}

          {/* ================================================= */}
          {/* OTP */}
          {/* ================================================= */}

          {step === "otp" && (
            <div className="bg-card border rounded-lg p-6">

              <OtpScreen
                identifier={mobileNumber}
                code={otpCode}
                onCodeChange={setOtpCode}
                error={otpError}
                busy={otpBusy}
                seconds={otpSeconds}
                onResend={handleResend}
                onVerify={handleVerify}
                onBack={() =>
                  setStep("details")
                }
                title="Verify your identity"
                description={`We sent a 6-digit code to ${mobileNumber}`}
                showStep={false}
                showDemoOtp={false}
              />

            </div>
          )}

          {/* ================================================= */}
          {/* CONFIRM */}
          {/* ================================================= */}

          {step === "confirm" && (
            <div className="bg-card border rounded-lg p-6">

              <h2 className="text-sm font-semibold text-foreground mb-4">
                Confirm Payment
              </h2>

              <div className="space-y-4">

                <div className="grid gap-4 sm:grid-cols-3">

                  <div className="bg-muted/30 p-3 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      Loan Number
                    </p>

                    <p className="text-sm font-medium">
                      {loanNumber}
                    </p>
                  </div>

                  <div className="bg-muted/30 p-3 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      Amount
                    </p>

                    <p className="text-sm font-medium">
                      ₹{amount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="bg-muted/30 p-3 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      Payment Method
                    </p>

                    <p className="text-sm font-medium">
                      UPI (PhonePe)
                    </p>
                  </div>

                  <div className="bg-muted/30 p-3 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      Mobile Number
                    </p>

                    <p className="text-sm font-medium">
                      {mobileNumber}
                    </p>
                  </div>

                </div>

                {paymentStatus && (
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">
                      Payment Status
                    </p>

                    <p className="text-sm font-medium capitalize">
                      {paymentStatus}
                    </p>
                  </div>
                )}

                {error && (
                  <p className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <div className="flex items-center gap-3 p-3 bg-primary-soft/20 rounded-lg">

                  <Shield className="h-5 w-5 text-primary" />

                  <div>

                    <p className="text-sm font-medium">
                      Secure Payment
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Your payment is protected with
                      bank-level security
                    </p>

                  </div>

                </div>

                <div className="flex gap-3">

                  <Button
                    variant="outline"
                    className="flex-1"
                    disabled={paymentLoading}
                    onClick={() =>
                      setStep("otp")
                    }
                  >
                    Back
                  </Button>

                  <Button
                    className="flex-1"
                    disabled={paymentLoading}
                    onClick={
                      handleConfirmPayment
                    }
                  >
                    {paymentLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Pay Now"
                    )}
                  </Button>

                </div>

              </div>
            </div>
          )}

        </div>

        {/* SIDEBAR */}
        <div className="space-y-4">

          <Card>

            <div className="flex items-center gap-2">

              <CreditCard className="h-4 w-4 text-primary" />

              <p className="text-sm font-semibold">
                Payment Summary
              </p>

            </div>

            <div className="mt-3 space-y-2 text-sm">

              <div className="flex justify-between">

                <span className="text-muted-foreground">
                  Amount Due
                </span>

                <span className="font-medium">
                  ₹{amount.toLocaleString("en-IN")}
                </span>

              </div>

              <div className="flex justify-between">

                <span className="text-muted-foreground">
                  Processing Fee
                </span>

                <span className="font-medium">
                  ₹0
                </span>

              </div>

              <div className="border-t pt-2 flex justify-between font-semibold">

                <span>Total</span>

                <span>
                  ₹{amount.toLocaleString("en-IN")}
                </span>

              </div>

            </div>

          </Card>

          <Card>

            <div className="space-y-2">

              <div className="flex items-center gap-2 text-xs text-muted-foreground">

                <Lock className="h-3 w-3" />

                <span>
                  Bank-level security
                </span>

              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">

                <Shield className="h-3 w-3" />

                <span>
                  Encrypted transactions
                </span>

              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">

                <Building2 className="h-3 w-3" />

                <span>
                  RBI compliant partners
                </span>

              </div>

            </div>

          </Card>

        </div>

      </div>

    </div>
  );
}

export default PaymentPage;