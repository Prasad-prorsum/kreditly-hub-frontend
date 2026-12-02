// pages/PaymentSuccess.tsx

import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  CheckCircle,
  Download,
  Printer,
  Home,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Payments } from "@/AxiosService/Apiservice";
import { useSession } from "@/Store/session";
import { Payment } from "@/AxiosService/services/payment.service";

function PaymentSuccess() {
  const navigate = useNavigate();

  const { paymentId } = useParams<{
    paymentId: string;
  }>();

  const session = useSession();
  const userId = session.userId;

  const [payment, setPayment] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // =====================================================
  // PAGE TITLE
  // =====================================================

  useEffect(() => {
    document.title =
      "Payment Successful — Kreditly";
  }, []);

  // =====================================================
  // FETCH PAYMENT DETAILS
  // =====================================================

  const fetchPaymentDetails = async () => {
    if (!paymentId) {
      setError("Payment ID is missing");
      setLoading(false);
      return;
    }

    if (!userId) {
      setError(
        "User session is missing. Please login again."
      );
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      console.log(
        "Fetching payment details:",
        {
          paymentId,
          userId,
        }
      );

      const response =
        await Payment.getPaymentDetails(
          paymentId,
          userId
        );

      console.log(
        "Payment details response ====>",
        response
      );

      // Backend returns payment object directly
      if (!response?.paymentId) {
        throw new Error(
          "Unable to load payment details"
        );
      }

      setPayment(response);

    } catch (error: any) {
      console.error(
        "Payment details error ====>",
        error
      );

      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load payment details"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FETCH ON PAGE LOAD
  // =====================================================

  useEffect(() => {
    void fetchPaymentDetails();
  }, [paymentId, userId]);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">

        <div className="bg-card border rounded-lg p-8 text-center">

          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />

          <h1 className="text-xl font-semibold">
            Loading payment details...
          </h1>

          <p className="text-sm text-muted-foreground mt-2">
            Please wait while we fetch your payment receipt.
          </p>

        </div>

      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error || !payment) {
    return (
      <div className="max-w-2xl mx-auto">

        <div className="bg-card border rounded-lg p-8 text-center">

          <h1 className="text-xl font-semibold">
            Unable to load payment details
          </h1>

          <p className="text-sm text-muted-foreground mt-2">
            {error ||
              "Payment details were not found."}
          </p>

          <div className="flex justify-center gap-3 mt-6">

            <Button
              variant="outline"
              onClick={() =>
                void fetchPaymentDetails()
              }
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>

            <Button
              onClick={() =>
                navigate("/app/repayments")
              }
            >
              <Home className="h-4 w-4 mr-2" />
              Repayments
            </Button>

          </div>

        </div>

      </div>
    );
  }

  // =====================================================
  // PAYMENT SUCCESS UI
  // =====================================================

  return (
    <div className="max-w-2xl mx-auto">

      <div className="bg-card border rounded-lg p-8 text-center">

        {/* SUCCESS ICON */}

        <div className="flex justify-center mb-4">

          <div className="h-20 w-20 rounded-full bg-success-soft flex items-center justify-center">

            <CheckCircle className="h-10 w-10 text-success" />

          </div>

        </div>

        {/* TITLE */}

        <h1 className="text-2xl font-semibold tracking-tight">
          Payment Successful!
        </h1>

        <p className="text-muted-foreground mt-1">
          Your loan payment has been processed successfully.
        </p>

        {/* AMOUNT */}

        <div className="mt-6 bg-success-soft/30 border border-success/20 rounded-lg p-4">

          <p className="text-sm text-muted-foreground">
            Amount Paid
          </p>

          <p className="text-3xl font-bold text-success mt-1">
            ₹
            {Number(
              payment.amount
            ).toLocaleString("en-IN")}
          </p>

          <p className="text-xs text-muted-foreground mt-1">
            Payment completed successfully
          </p>

        </div>

        {/* PAYMENT DETAILS */}

        <div className="mt-6 text-left">

          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Payment Summary
          </h3>

          <div className="rounded-lg bg-muted/30">

            <div className="grid grid-cols-2 p-4">

              {/* LEFT */}

              <div className="space-y-4 pr-6">

                <div className="flex items-center justify-between gap-4">

                  <span className="text-xs text-muted-foreground">
                    Loan Number
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {payment.loanNumber || "-"}
                  </span>

                </div>

                <div className="flex items-center justify-between gap-4">

                  <span className="text-xs text-muted-foreground">
                    Payment Date
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {payment.paymentDate || "-"}
                  </span>

                </div>

                <div className="flex items-center justify-between gap-4">

                  <span className="text-xs text-muted-foreground">
                    Payment Time
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {payment.paymentTime || "-"}
                  </span>

                </div>

              </div>

              {/* RIGHT */}

              <div className="space-y-4 border-l pl-6">

                <div className="flex items-center justify-between gap-4">

                  <span className="text-xs text-muted-foreground">
                    Payment Method
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {payment.paymentMethod || "-"}
                  </span>

                </div>

                <div className="flex items-center justify-between gap-4">

                  <span className="text-xs text-muted-foreground">
                    Payment Provider
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {payment.paymentProvider || "-"}
                  </span>

                </div>

                <div className="flex items-center justify-between gap-4">

                  <span className="text-xs text-muted-foreground">
                    Transaction ID
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {payment.transactionId || "-"}
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* STATUS */}

        <div className="mt-4 bg-success-soft/30 border border-success/20 rounded-lg p-3">

          <p className="text-sm">

            <span className="text-muted-foreground">
              Payment Status:
            </span>{" "}

            <span className="font-semibold text-success capitalize">
              {payment.status || "SUCCESS"}
            </span>

          </p>

        </div>

        {/* THANK YOU */}

        <div className="mt-6 bg-primary-soft/20 border border-primary/20 rounded-lg p-4">

          <p className="text-sm font-medium text-foreground">
            Thank you for choosing Kreditly!
          </p>

          <p className="text-xs text-muted-foreground mt-1">
            Your payment is safe and secure with us.
          </p>

        </div>

        {/* ACTIONS */}

        <div className="mt-6 flex flex-wrap gap-3 justify-center">

          <Button
            variant="outline"
            onClick={() =>
              navigate(
                `/app/transactions/${payment.transactionId}`
              )
            }
          >
            <Download className="h-4 w-4 mr-2" />
            View Receipt
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              window.print()
            }
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>

          <Button
            onClick={() =>
              navigate("/app/repayments")
            }
          >
            <Home className="h-4 w-4 mr-2" />
            Done
          </Button>

        </div>

      </div>

    </div>
  );
}

export default PaymentSuccess;