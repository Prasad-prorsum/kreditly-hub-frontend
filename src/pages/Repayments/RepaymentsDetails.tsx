// components/repayments/RepaymentDetails.tsx
 
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Pill } from "@/CoreComponents/primitives";
import { currency } from "@/StaticData/static-data";
import { Repayment } from "@/AxiosService/Apiservice";
import { toast } from "sonner";
import { useParams,useNavigate } from "react-router-dom";
import { useSession } from "@/Store/session";
 
interface RepaymentDetailsProps {
  route?: string;
}
 
interface RepaymentDetailData {
  id: string;
  loan: string;
  loanId: string;
  amount: number;
  principalAmount: number;
  interestAmount: number;
  taxAmount: number;
  due: string;
  status: string;
  paymentMethod: string;
  transactionId: string;
}
 
const RepaymentDetails = ({ route }: RepaymentDetailsProps) => {
  const { RepaymentId } = useParams<{ RepaymentId: string }>();
  const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId || "KRT-1";

  const navigate = useNavigate();


  const [data, setData] =
    useState<RepaymentDetailData | null>(null);

  const [loading, setLoading] = useState(true);

  // ============================
  // GET REPAYMENT DETAILS
  // ============================
 const getRepaymentDetails = useCallback(async () => {
  try {
    setLoading(true);

    const response = await Repayment.getRepaymentDetails(
      RepaymentId,
      userId
    );

    if (response?.status === true) {
      setData(response.data);
    } else {
      toast.error(response?.message || "Failed to get repayment details");
      setData(null);
    }
  } catch (error: any) {
    console.log("Repayment details error ====>", error);
    toast.error(error?.message || "Failed to get repayment details");
    setData(null);
  } finally {
    setLoading(false);
  }
}, [RepaymentId, userId]);

useEffect(() => {
  if (RepaymentId) {
    getRepaymentDetails();
  }
}, [RepaymentId, userId, getRepaymentDetails]);

  
  // ============================
  // LOADING
  // ============================
  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground">
        Loading repayment details...
      </div>
    );
  }

  // ============================
  // NO DATA
  // ============================
  if (!data) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground">
        Repayment details not found.
      </div>
    );
  }

  // ============================
  // STATUS TONE
  // ============================
  const getStatusTone = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "success";

      case "upcoming":
        return "warning";

      case "overdue":
        return "danger";

      default:
        return "info";
    }
  };

  return (
    <>
      {/* ============================
          HEADER
      ============================ */}

      {route !== "application" && (
        <>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-3xl font-semibold tracking-tight">
              Repayment Details
            </h1>
            

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                Print
              </Button>

              <Button
                size="sm"
                onClick={() => {
                  alert(
                    "Download receipt functionality"
                  );
                }}
              >
                Download Receipt
              </Button>
            </div>
          </div>

           {/* BACK BUTTON */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          navigate("/app/repayments")
        }
        className="mt-5 mb-4 px-2"
      >
        ← Back to Repayments
      </Button>

          {/* ============================
              REPAYMENT SUMMARY
          ============================ */}

          <div className="mt-5 rounded-xl border bg-card">
            <div className="grid grid-cols-1 gap-6 p-4 sm:grid-cols-2 sm:p-6">

              {/* LEFT COLUMN */}
              <div className="space-y-4 sm:pr-6">

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Repayment ID
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {data.id}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Loan
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {data.loan}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Loan ID
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {data.loanId}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Due Date
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {data.due}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Status
                  </span>

                  <Pill tone={getStatusTone(data.status)}>
                    {data.status}
                  </Pill>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-4 border-l-0 sm:border-l sm:pl-6">

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Total Amount
                  </span>

                  <span className="text-sm font-semibold text-foreground">
                    {currency(data.amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Principal Amount
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {currency(data.principalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Interest Amount
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {currency(data.interestAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Tax Amount
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {currency(data.taxAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Payment Method
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {data.paymentMethod || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Transaction ID
                  </span>

                  <span className="text-sm font-medium text-foreground">
                    {data.transactionId || "-"}
                  </span>
                </div>

              </div>
            </div>
          </div>
        </>
      )}

      {/* ============================
          PAYMENT BREAKDOWN
      ============================ */}

      <div className="mt-6 rounded-xl border bg-card">
        <div className="border-b px-4 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-foreground">
            Payment Breakdown
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Details of this repayment amount.
          </p>
        </div>

        <div className="divide-y">

          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            <span className="text-sm text-muted-foreground">
              Principal
            </span>

            <span className="text-sm font-medium text-foreground">
              {currency(data.principalAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            <span className="text-sm text-muted-foreground">
              Interest
            </span>

            <span className="text-sm font-medium text-foreground">
              {currency(data.interestAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            <span className="text-sm text-muted-foreground">
              Tax
            </span>

            <span className="text-sm font-medium text-foreground">
              {currency(data.taxAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between bg-muted/30 px-4 py-4 sm:px-6">
            <span className="text-sm font-semibold text-foreground">
              Total
            </span>

            <span className="text-base font-semibold text-foreground">
              {currency(data.amount)}
            </span>
          </div>

        </div>
      </div>
    </>
  );
};

export default RepaymentDetails;