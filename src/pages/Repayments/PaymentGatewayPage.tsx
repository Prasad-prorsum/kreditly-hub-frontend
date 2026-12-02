
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
  Receipt,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/CoreComponents/primitives";
import { Payment } from "@/AxiosService/services/payment.service";
import { useSession } from "@/Store/session";

type PaymentMode = "UPI" | "CARD" | "NET_BANKING";

type GatewayPaymentData = {
  loanId: string;
  loanNumber: string;
  repaymentId: string;
  paymentId: string;
  transactionId: string;
  amount: number;
  paidBy: string;
  mobileNumber: string;
};

function PaymentGatewayPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSession();
  const { userId } = session;

  const paymentData = location.state as GatewayPaymentData | null;

  const [paymentMode, setPaymentMode] =
    useState<PaymentMode>("UPI");

  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState<
    "SUCCESS" | "FAILED" | null
  >(null);

  const [resultMessage, setResultMessage] = useState("");

  // Prevent opening the gateway without payment details.
  if (
    !paymentData ||
    !paymentData.paymentId ||
    !paymentData.repaymentId ||
    !paymentData.amount
  ) {
    return (
      <div className="max-w-xl mx-auto p-6">
        <Card>
          <div className="p-6 text-center space-y-4">
            <XCircle className="h-12 w-12 text-destructive mx-auto" />

            <h2 className="text-xl font-semibold">
              Payment Information Missing
            </h2>

            <p className="text-sm text-muted-foreground">
              Please initiate your payment again from the
              repayments page.
            </p>

            <Button
              onClick={() => navigate("/app/repayments")}
            >
              Back to Repayments
            </Button>
          </div>
        </Card>
      </div>
    );
  }
const handlePayment = async (
  status: "SUCCESS" | "FAILED" | "PROCESSING"
) => {
  if (loading) return;

  try {
    setLoading(true);
    setResult(null);
    setResultMessage("");

    // Create a new payment record for every attempt.
    const initiateResponse = await Payment.initiatePayment(
      paymentData.repaymentId,
      userId
    );

    const newPayment = initiateResponse?.data ?? initiateResponse;

    // Confirm payment with the selected status.
    const response = await Payment.confirmPayment(
      paymentData.repaymentId,
      {
        paymentId: newPayment.paymentId,
        paymentMethod: paymentMode,
        paymentProvider: "Bill PAY",
        status,
      },
      userId
    );

    const paymentResult = response?.data ?? response;

    console.log("SELECTED PAYMENT STATUS:", status);
    console.log("API PAYMENT RESULT:", paymentResult);

    // Use the selected status for the payment gateway simulation.
    const finalStatus = status;

    setResult(finalStatus);

    setResultMessage(
      finalStatus === "SUCCESS"
        ? "Payment completed successfully."
        : finalStatus === "FAILED"
        ? "Payment failed. Please try again."
        : "Payment is being processed."
    );

  } catch (error: any) {
    console.error("PAYMENT ERROR:", error);

    setResult("FAILED");
    setResultMessage(getErrorMessage(error));

  } finally {
    setLoading(false);
  }
};

const getErrorMessage = (error: any) =>
  error?.response?.data?.message ||
  error?.data?.message ||
  error?.message ||
  "Unable to process payment.";
 
  const handleCloseResult = () => {
    if (result === "SUCCESS") {
      navigate("/app/repayments", {
        replace: true,
      });
    } else {
      setResult(null);
      setResultMessage("");
    }
  };

  const formatAmount = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* HEADER */}

      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="-ml-2"
        disabled={loading}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-primary/10">
          <ShieldCheck className="h-8 w-8 text-primary" />
        </div>

        <h1 className="text-2xl font-semibold">
          Secure Payment Gateway
        </h1>

        <p className="text-sm text-muted-foreground">
          Review your payment details and select a payment mode.
        </p>

        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Lock className="h-3 w-3" />
          Demo Payment Environment
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-5">

        {/* PAYMENT DETAILS */}

        <div className="md:col-span-3 space-y-4">

          <Card>
            <div className="p-5 space-y-4">

              <h2 className="font-semibold flex items-center gap-2">
                <Receipt className="h-4 w-4 text-primary" />
                Transaction Details
              </h2>

              <div className="space-y-3 text-sm">

                <DetailRow
                  label="Loan ID"
                  value={paymentData.loanId || paymentData.loanNumber}
                />

                <DetailRow
                  label="Loan Number"
                  value={paymentData.loanNumber}
                />

                <DetailRow
                  label="Repayment ID"
                  value={paymentData.repaymentId}
                />

                <DetailRow
                  label="Payment ID"
                  value={paymentData.paymentId}
                />

                <DetailRow
                  label="Transaction ID"
                  value={paymentData.transactionId}
                />

                <DetailRow
                  label="Paid By"
                  value={paymentData.paidBy}
                />

                <DetailRow
                  label="Mobile Number"
                  value={paymentData.mobileNumber}
                />

              </div>
            </div>
          </Card>

          {/* PAYMENT MODE */}

          <Card>
            <div className="p-5 space-y-4">

              <h2 className="font-semibold">
                Select Payment Mode
              </h2>

              <div className="grid gap-3">

                <PaymentModeOption
                  icon={<Smartphone className="h-5 w-5" />}
                  label="UPI"
                  description="Pay using UPI"
                  selected={paymentMode === "UPI"}
                  onClick={() => setPaymentMode("UPI")}
                />

                <PaymentModeOption
                  icon={<CreditCard className="h-5 w-5" />}
                  label="Credit / Debit Card"
                  description="Pay using your card"
                  selected={paymentMode === "CARD"}
                  onClick={() => setPaymentMode("CARD")}
                />

                <PaymentModeOption
                  icon={<Building2 className="h-5 w-5" />}
                  label="Net Banking"
                  description="Pay through your bank"
                  selected={paymentMode === "NET_BANKING"}
                  onClick={() => setPaymentMode("NET_BANKING")}
                />

              </div>
            </div>
          </Card>

        </div>

        {/* PAYMENT SUMMARY */}

        <div className="md:col-span-2 space-y-4">

          <Card>
            <div className="p-5 space-y-4">

              <h2 className="font-semibold">
                Payment Summary
              </h2>

              <p className="text-sm text-muted-foreground">
                Total Amount Payable
              </p>

              <h1 className="text-3xl font-bold">
                {formatAmount(paymentData.amount)}
              </h1>

              <div className="border-t pt-3 space-y-3 text-sm">

                <DetailRow
                  label="Payment Mode"
                  value={paymentMode.replace("_", " ")}
                />

                <DetailRow
                  label="Payment Status"
                  value="Pending"
                />

                <DetailRow
                  label="Paid By"
                  value={paymentData.paidBy}
                />

              </div>

              <div className="bg-muted/40 rounded-lg p-3 text-xs text-muted-foreground">
                This is a simulated payment gateway.
                No actual money will be transferred.
              </div>

            </div>
          </Card>

          {/* DEMO GATEWAY BUTTONS */}

          <Card>
            <div className="p-5 space-y-3">

              <h2 className="font-semibold text-sm">
                Simulate Gateway Response
              </h2>

              <Button
  className="w-full"
  onClick={() => handlePayment("SUCCESS")}
  disabled={loading || !!result}
>
  {loading ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Processing...
    </>
  ) : (
    <>
      <CheckCircle2 className="mr-2 h-4 w-4" />
      Success
    </>
  )}
</Button>

<Button
  variant="destructive"
  className="w-full"
  onClick={() => handlePayment("FAILED")}
  disabled={loading || !!result}
>
  <XCircle className="mr-2 h-4 w-4" />
  Failure
</Button>

<Button
  variant="outline"
  className="w-full"
  onClick={() => handlePayment("PROCESSING")}
  disabled={loading || !!result}
>
  <Loader2 className="mr-2 h-4 w-4" />
  Processing
</Button>

            </div>
          </Card>

        </div>
      </div>

      {/* RESULT POPUP */}

      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            className="bg-background w-full max-w-md rounded-xl shadow-xl p-6 text-center space-y-4"
          >

            {result === "SUCCESS" ? (
              <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto" />
            ) : (
              <XCircle className="h-16 w-16 text-destructive mx-auto" />
            )}

            <h2 className="text-xl font-bold">
              {result === "SUCCESS"
                ? "Payment Successful!"
                : "Payment Failed!"}
            </h2>

            <p className="text-sm text-muted-foreground">
              {resultMessage}
            </p>

            <div className="bg-muted/40 rounded-lg p-4 text-sm space-y-2 text-left">

              <DetailRow
                label="Transaction ID"
                value={paymentData.transactionId}
              />

              <DetailRow
                label="Loan Number"
                value={paymentData.loanNumber}
              />

              <DetailRow
                label="Amount"
                value={formatAmount(paymentData.amount)}
              />

              <DetailRow
                label="Payment Mode"
                value={paymentMode}
              />

              <DetailRow
                label="Status"
                value={result}
              />

            </div>

            <Button
              className="w-full"
              onClick={handleCloseResult}
            >
              {result === "SUCCESS"
                ? "Back to Repayments"
                : "Try Again"}
            </Button>

          </div>
        </div>
      )}

    </div>
  );
}

// =====================================================
// REUSABLE COMPONENTS
// =====================================================

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between items-start gap-3">
      <span className="text-muted-foreground">
        {label}
      </span>

      <span className="font-medium text-right break-all">
        {value || "-"}
      </span>
    </div>
  );
}

function PaymentModeOption({
  icon,
  label,
  description,
  selected,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 border rounded-lg p-3 text-left transition-colors ${
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:bg-muted/40"
      }`}
    >
      <span className="text-primary">
        {icon}
      </span>

      <span className="flex-1">
        <span className="block text-sm font-medium">
          {label}
        </span>

        <span className="block text-xs text-muted-foreground">
          {description}
        </span>
      </span>

      <span
        className={`h-4 w-4 rounded-full border-2 ${
          selected
            ? "border-primary bg-primary"
            : "border-muted-foreground"
        }`}
      />
    </button>
  );
}

export default PaymentGatewayPage;
