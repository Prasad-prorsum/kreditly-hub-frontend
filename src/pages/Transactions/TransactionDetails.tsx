import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { Transcations } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";
import { Loading, Pill } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/Styles/utils";
import ReceiptDownload from "@/CoreComponents/ReceiptDownload";
import { Download } from "lucide-react";
import { formatDate } from "@/CoreComponents/dateUtils";

function TransactionDetails() {
  const { transactionId } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = `Transaction #${transactionId} — Kreditly`;

    if (transactionId) {
      getTransactionDetails(transactionId);
    }
  }, [transactionId]);

  const getTransactionDetails = async (id: string) => {
    try {
      setIsLoading(true);

      const response =
        await Transcations.transcationDetials(id);

      console.log(
        "Transaction Details response ====>",
        response
      );

      if (response.status === true) {
        setTransaction(response.data);
      }
    } catch (error: any) {
      console.log(
        "Transaction Details error ====>",
        error
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Loading rows={6} />;
  }

  if (!transaction) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-semibold">
            Transaction not found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            The transaction you're looking for doesn't exist
            or has been removed.
          </p>

          <Button
            onClick={() => navigate("/app/transactions")}
            className="mt-5"
          >
            Back to Transactions
          </Button>
        </div>
      </div>
    );
  }

  const isCredit = transaction.entityType == "credit" ? true:false ;

  // Additional transaction information
  const transactionDetails = {
    description:
      transaction.desc ||
      "Loan Disbursement for Personal Loan",

    from:
      transaction.from ||
      "Kreditly Finance Pvt Ltd.",

    to:
      transaction.to ||
      "John Doe",

    paymentMode:
      transaction.paymentMode ||
      "NEFT / Bank Transfer",

    remarks:
      transaction.remarks ||
      "Loan amount credited to your registered bank account.",

    referenceNote:
      transaction.referenceNote ||
      "Receipt for Loan Disbursement",

    principalAmount: transaction.amount,

    processingFee:
      transaction.processingFee || 0,

    gst:
      transaction.gst || 0,

    otherCharges:
      transaction.otherCharges || 0,

    settlementDate:
      transaction.date,
  };

  const referenceNumber =
    `RCPT-${transaction.id.slice(-5)}`;

// ============================
const getStatusStyles = (status: string) => {
  switch (status) {
    case "COMPLETED":
    case "SUCCESS":
      return {
        container:
          "border-green-200 bg-green-50 dark:border-green-900/40 dark:bg-green-950/20",
        text: "text-green-700 dark:text-green-400",
      };

    case "FAILED":
      return {
        container:
          "border-red-200 bg-red-50 dark:border-red-900/40 dark:bg-red-950/20",
        text: "text-red-700 dark:text-red-400",
      };

    case "PENDING":
      return {
        container:
          "border-yellow-200 bg-yellow-50 dark:border-yellow-900/40 dark:bg-yellow-950/20",
        text: "text-yellow-700 dark:text-yellow-400",
      };

    default:
      return {
        container:
          "border-blue-200 bg-blue-50 dark:border-blue-900/40 dark:bg-blue-950/20",
        text: "text-blue-700 dark:text-blue-400",
      };
  }
};

// ============================
  const statusStyles =
    getStatusStyles(transaction.status);





  return (
    <div className="mx-auto w-full max-w-5xl pb-10">

      {/* PAGE HEADER */}
      <div className="mb-5">

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <h1 className="text-3xl font-semibold tracking-tight">
            Transaction Details
          </h1>

          <div className="flex flex-wrap gap-2">

            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
            >
              Print
            </Button>

            <ReceiptDownload
  title="Transaction Receipt"
  fileName={`transaction-${transaction.id}`}
  sections={[
    {
      title: "Transaction Details",
      fields: [
        {
          label: "Transaction Type",
          value: isCredit
            ? "Credit Transaction"
            : "Debit Transaction",
        },
        {
          label: "Amount",
          value: `${isCredit ? "+" : "−"}${currency(
            Math.abs(transaction.amount)
          )}`,
        },
        {
          label: "Description",
          value: transaction.desc,
        },
        {
          label: "Transaction Status",
          value: transaction.status,
        },
        {
          label: "Date & Time",
          value: transaction.date,
        },
        {
          label: "Transaction ID",
          value: transaction.id,
        },
        {
          label: "Reference",
          value: referenceNumber,
        },
      ],
    },

    {
      title: "Transaction Information",
      fields: [
        {
          label: "Description",
          value: transactionDetails.description,
        },
        {
          label: "Transaction Type",
          value: isCredit ? "Credit" : "Debit",
        },
        {
          label: "Status",
          value: transaction.status,
        },
        {
          label: "Date & Time",
          value: transaction.date,
        },
        {
          label: "Role",
          value: transaction.role,
        },
        {
          label: "Payment Mode",
          value: transactionDetails.paymentMode,
        },
        {
          label: "From",
          value: transactionDetails.from,
        },
        {
          label: "To",
          value: transactionDetails.to,
        },
        {
          label: "Remarks",
          value: transactionDetails.remarks,
        },
      ],
    },

    {
      title: "Amount Summary",
      fields: [
        {
          label: "Principal Amount",
          value: currency(
            Math.abs(
              transactionDetails.principalAmount
            )
          ),
        },
        {
          label: "Processing Fee",
          value: currency(
            transactionDetails.processingFee
          ),
        },
        {
          label: "GST (0%)",
          value: currency(
            transactionDetails.gst
          ),
        },
        {
          label: "Other Charges",
          value: currency(
            transactionDetails.otherCharges
          ),
        },
        {
          label: "Total Amount",
          value: `${isCredit ? "+" : "−"}${currency(
            Math.abs(transaction.amount)
          )}`,
        },
      ],
    },
  ]}
/>

          </div>
        </div>
      </div>

      {/* BACK BUTTON */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          navigate("/app/transactions")
        }
        className="mb-4 px-2"
      >
        ← Back to Transactions
      </Button>

      {/* TRANSACTION HERO */}
      <div className="overflow-hidden rounded-xl border bg-card">

        <div className="px-6 py-7 sm:px-8">

          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">

            {/* Amount */}
            <div>

              <Pill
                tone={
                  isCredit
                    ? "success"
                    : "danger"
                }
              >
                {isCredit
                  ? "Credit Transaction"
                  : "Debit Transaction"}
              </Pill>

              <div
                className={cn(
                  "mt-3 text-3xl font-bold tracking-tight sm:text-4xl",
                  isCredit
                    ? "text-success"
                    : "text-destructive"
                )}
              >
                {isCredit ? "+" : "−"}
                {currency(
                  Math.abs(transaction.amount)
                )}
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {transaction.desc}
              </p>

            </div>

            {/* Status */}
            <div
              className={cn(
                "rounded-lg border px-5 py-3 md:min-w-[190px]",
                statusStyles.container
              )}
            >
              <p className="text-xs text-muted-foreground">
                Transaction Status
              </p>

              <p
                className={cn(
                  "mt-1 text-sm font-semibold capitalize",
                  statusStyles.text
                )}
              >
                {transaction.status}
              </p>
            </div>

          </div>

          {/* Transaction meta */}
          <div className="mt-7 grid gap-4 rounded-lg border bg-muted/20 p-4 sm:grid-cols-3">

            <div>
              <p className="text-xs text-muted-foreground">
                Date & Time
              </p>

              <p className="mt-1 text-sm font-medium">
                {formatDate(transaction.date)}
              </p>
            </div>

            <div className="sm:border-l sm:pl-5">
              <p className="text-xs text-muted-foreground">
                Transaction ID
              </p>

              <p className="mt-1 break-all font-mono text-sm font-medium">
                {transaction.id}
              </p>
            </div>

            <div className="sm:border-l sm:pl-5">
              <p className="text-xs text-muted-foreground">
                Reference
              </p>

              <p className="mt-1 font-mono text-sm font-medium">
                {referenceNumber}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* TRANSACTION INFORMATION */}
      <div className="mt-5 rounded-xl border bg-card">

        <div className="border-b px-6 py-4 sm:px-8">
          <h2 className="text-base font-semibold">
            Transaction Information
          </h2>
        </div>

        <div className="grid grid-cols-2 p-4">

          {/* Left Column */}
          <div className="space-y-4 pr-6">

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Description
              </span>

              <span className="text-sm font-medium text-foreground">
                {transactionDetails.description}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Transaction Type
              </span>

              <span
                className={cn(
                  "text-sm font-medium",
                  isCredit
                    ? "text-success"
                    : "text-destructive"
                )}
              >
                {isCredit ? "Credit" : "Debit"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Status
              </span>

              <span className="text-sm font-medium capitalize text-foreground">
                {transaction.status}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Date & Time
              </span>

              <span className="text-sm font-medium text-foreground">
                {formatDate(transaction.date)}
              </span>
            </div>

            {/* <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Role
              </span>

              <span className="text-sm font-medium capitalize text-foreground">
                {transaction.role}
              </span>
            </div> */}

          </div>

          {/* Right Column */}
          <div className="space-y-4 border-l pl-6">

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Payment Mode
              </span>

              <span className="text-sm font-medium text-foreground">
                {transactionDetails.paymentMode}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                From
              </span>

              <span className="text-sm font-medium text-foreground">
                {transactionDetails.from}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                To
              </span>

              <span className="text-sm font-medium text-foreground">
                {transactionDetails.to}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Remarks
              </span>

              <span className="text-sm font-medium text-foreground">
                {transactionDetails.remarks}
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* AMOUNT SUMMARY */}
      <div className="mt-5 rounded-xl border bg-card">

        <div className="border-b px-6 py-4 sm:px-8">
          <h2 className="text-base font-semibold">
            Amount Summary
          </h2>
        </div>

        <div className="px-6 py-5 sm:px-8">

          <div className="space-y-4">

            <SummaryRow
              label="Principal Amount"
              value={currency(
                Math.abs(
                  transactionDetails.principalAmount
                )
              )}
            />

            <SummaryRow
              label="Processing Fee"
              value={currency(
                transactionDetails.processingFee
              )}
            />

            <SummaryRow
              label="GST (0%)"
              value={currency(
                transactionDetails.gst
              )}
            />

            <SummaryRow
              label="Other Charges"
              value={currency(
                transactionDetails.otherCharges
              )}
            />

          </div>

          <div className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 dark:border-green-900/40 dark:bg-green-950/20">

            <div className="flex items-center justify-between">

              <span className="text-sm font-semibold text-green-800 dark:text-green-400">
                Total Amount
              </span>

              <span
                className={cn(
                  "text-lg font-bold",
                  isCredit
                    ? "text-success"
                    : "text-destructive"
                )}
              >
                {isCredit ? "+" : "−"}
                {currency(
                  Math.abs(transaction.amount)
                )}
              </span>

            </div>
          </div>

        </div>
      </div>

      {/* Help Section */}
      <div className="mt-4 rounded-lg bg-muted/30 p-4 text-center">

        <p className="text-sm text-muted-foreground">
          Need help with this transaction?
        </p>

        <Button
          variant="link"
          size="sm"
          className="text-sm"
          onClick={() =>
            navigate("/app/support")
          }
        >
          Contact Support
        </Button>

      </div>

    </div>
  );
}

function InfoItem({
  label,
  value,
  valueClass,
  capitalize = false,
}: {
  label: string;
  value: React.ReactNode;
  valueClass?: string;
  capitalize?: boolean;
}) {
  return (
    <div className="border-b p-5 last:border-b-0 sm:p-6 lg:[&:nth-child(3n)]:border-l lg:[&:nth-child(3n+2)]:border-l">

      <p className="text-xs text-muted-foreground">
        {label}
      </p>

      <p
        className={cn(
          "mt-1.5 text-sm font-medium text-foreground",
          capitalize && "capitalize",
          valueClass
        )}
      >
        {value}
      </p>

    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-dashed pb-3 text-sm last:border-b-0 last:pb-0">

      <span className="text-muted-foreground">
        {label}
      </span>

      <span className="font-medium text-foreground">
        {value}
      </span>

    </div>
  );
}

export default TransactionDetails;
