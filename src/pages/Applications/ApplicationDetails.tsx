// pages/ApplicationDetails.tsx
 
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
 
import {
  Applications,
  DigiLocker,
  Repayment,
  Transcations,
} from "@/AxiosService/Apiservice";
 
import { currency } from "@/StaticData/static-data";
 
import {
  DataTable,
  Loading,
  Pill,
} from "@/CoreComponents/primitives";
 
import { Button } from "@/components/ui/button";
 
import {
  ArrowLeft,
  FileText,
  CheckCircle,
} from "lucide-react";
import { formatDate } from "@/CoreComponents/dateUtils";
 
// =====================================================
// STATUS TONE
// =====================================================
 
const getStatusTone = (
  status?: string
): "success" | "warning" | "danger" | "neutral" => {
  const value = status?.toLowerCase() ?? "";
 
  if (
    ["paid", "active", "approved", "completed", "success", "disbursed"].includes(value)
  ) {
    return "success";
  }
 
  if (
    ["pending", "under review", "processing", "upcoming"].includes(value)
  ) {
    return "warning";
  }
 
  if (
    ["rejected", "failed", "overdue", "cancelled"].includes(value)
  ) {
    return "danger";
  }
 
  return "neutral";
};
 
// =====================================================
// COMPONENT
// =====================================================
 
function ApplicationDetails() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
 
  // =====================================================
  // STATES
  // =====================================================
 
  const [application, setApplication] = useState<any>(null);
  const [repayment, setRepayment] = useState<any[]>([]);
  const [transaction, setTransaction] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 
  // =====================================================
  // PAGE TITLE
  // =====================================================
 
  useEffect(() => {
    document.title = `Application #${applicationId ?? ""} — Kreditly`;
  }, [applicationId]);
 
  // =====================================================
  // FETCH APPLICATION DETAILS
  // =====================================================
 
  useEffect(() => {
    let isMounted = true;
 
    if (!applicationId) {
      setError("Application ID is missing.");
      setLoading(false);
      return;
    }
 
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");
 
        setApplication(null);
        setRepayment([]);
        setTransaction(null);
        setDocuments([]);
 
        // =====================================================
        // 1. APPLICATION DETAILS
        // =====================================================
 
        const applicationResponse =
          await Applications.getApplicationDetails(applicationId);
 
        console.log(
          "Application Details ====>",
          applicationResponse
        );
 
        const applicationData =
          applicationResponse?.data ?? applicationResponse;
 
        if (!applicationData) {
          throw new Error("Application details not found.");
        }
 
        if (isMounted) {
          setApplication(applicationData);
        }
 
        // Get actual loan ID from application response
        const loanId =
          applicationData?.loanId ??
          applicationData?.loan_id ??
          null;
 
        // =====================================================
        // 2. REPAYMENT DETAILS
        // =====================================================
 
        let repaymentData: any[] = [];
 
        if (loanId) {
          try {
            const repaymentResponse =
              await Repayment.getRepayments({
                loanId: loanId,
              });
 
            console.log(
              "Repayment Details ====>",
              repaymentResponse
            );
 
            const responseData =
              repaymentResponse?.data ?? repaymentResponse;
 
            repaymentData = Array.isArray(responseData)
              ? responseData
              : Array.isArray(responseData?.content)
                ? responseData.content
                : Array.isArray(responseData?.repayments)
                  ? responseData.repayments
                  : Array.isArray(responseData?.data)
                    ? responseData.data
                    : [];
 
            if (isMounted) {
              setRepayment(repaymentData);
            }
          } catch (repaymentError) {
            console.error(
              "Repayment Details error ====>",
              repaymentError
            );
 
            repaymentData = [];
 
            if (isMounted) {
              setRepayment([]);
            }
          }
        } else {
          console.log(
            "No loan ID available. Skipping repayment API."
          );
 
          if (isMounted) {
            setRepayment([]);
          }
        }
 
        // =====================================================
        // 3. TRANSACTION DETAILS
        // =====================================================
 
        const transactionId =
          applicationData?.transactionId ??
          applicationData?.transaction_id ??
          repaymentData?.[0]?.transactionId ??
          repaymentData?.[0]?.transaction_id ??
          null;
 
        if (transactionId) {
          try {
            const transactionResponse =
              await Transcations.transcationDetials(
                transactionId
              );
 
            console.log(
              "Transaction Details ====>",
              transactionResponse
            );
 
            const transactionData =
              transactionResponse?.data ?? transactionResponse;
 
            if (isMounted) {
              setTransaction(transactionData);
            }
          } catch (transactionError) {
            console.error(
              "Transaction Details error ====>",
              transactionError
            );
 
            if (isMounted) {
              setTransaction(null);
            }
          }
        } else {
          console.log(
            "No transaction ID available. Skipping transaction API."
          );
 
          if (isMounted) {
            setTransaction(null);
          }
        }
 
        // =====================================================
        // 4. DIGILOCKER DOCUMENTS
        // =====================================================
 
        try {
          const documentResponse =
            await DigiLocker.getDocuments(applicationId);
 
          console.log(
            "DigiLocker Documents ====>",
            documentResponse
          );
 
          const documentData =
            documentResponse?.data ?? documentResponse;
 
          const documentList = Array.isArray(documentData)
            ? documentData
            : Array.isArray(documentData?.documents)
              ? documentData.documents
              : Array.isArray(documentData?.data)
                ? documentData.data
                : [];
 
          if (isMounted) {
            setDocuments(documentList);
          }
        } catch (documentError) {
          console.error(
            "DigiLocker error ====>",
            documentError
          );
 
          if (isMounted) {
            setDocuments([]);
          }
        }
      } catch (apiError: any) {
        console.error(
          "Application Details error ====>",
          apiError
        );
 
        if (isMounted) {
          setError(
            apiError?.message ??
              "Unable to load application details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
 
    fetchDetails();
 
    return () => {
      isMounted = false;
    };
  }, [applicationId]);
 
  // =====================================================
  // LOADING
  // =====================================================
 
  if (loading) {
    return <Loading rows={6} />;
  }
 
  // =====================================================
  // ERROR
  // =====================================================
 
  if (error || !application) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-semibold">
            Unable to load application
          </h2>
 
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "Application details not found."}
          </p>
 
          <Button
            onClick={() => navigate("/app/applications")}
            className="mt-4"
          >
            Back to Applications
          </Button>
        </div>
      </div>
    );
  }
 
  // =====================================================
  // APPLICATION DATA
  // =====================================================
 
  const applicationNumber =
    application.id ?? applicationId ?? "-";
 
  const loanNumber =
    application.loanNumber ??
    application.loan_number ??
    "-";
 
  const loanId =
    application.loanId ??
    application.loan_id ??
    null;
 
  const applicationDate =
    application.submitted ??
    application.applicationDate ??
    application.application_date ??
    "-";
 
  const lastUpdated =
    application.lastUpdated ??
    application.last_updated ??
    application.updatedAt ??
    application.updated_at ??
    "-";
 
  const totalLoanAmount =
    application.amount ??
    application.totalLoanAmount ??
    application.total_loan_amount ??
    application.loanAmount ??
    application.loan_amount ??
    0;
 
  // const approvedAmount =
  //   application.approvedAmount ??
  //   application.approved_amount ??
  //   0;
  const approvedAmount =
    totalLoanAmount;
 
  const interestRate =
    application.interestRate ??
    application.interest_rate ??
    application.rate ??
    0;
 
  const tenure =
    application.tenure ??
    application.tenureMonths ??
    application.tenure_months ??
    0;
 
  const status =
    application.status ?? "Pending";
 
  const purpose =
    application.purpose ?? "-";
 
  // =====================================================
  // TRANSACTION DATA
  // =====================================================
 
  const transactionData = transaction ?? {};
 
  const transactionAmount =
    transactionData.amount ?? 0;
 const entityType= transactionData.entityType;
  const transactionDate =
    transactionData.date ??
    transactionData.transactionDate ??
    transactionData.transaction_date ??
    "-";
 
  const transactionReference =
    transactionData.transactionId ??
    transactionData.transaction_id ??
    transactionData.id ??
    "-";
 
  const paymentMode =
    transactionData.paymentMode ??
    transactionData.payment_mode ??
    "-";
 
  const beneficiary =
    transactionData.to ??
    transactionData.beneficiary ??
    transactionData.payee ??
    "-";
 
  const bankName =
    transactionData.bankName ??
    transactionData.bank_name ??
    "-";
 
  // =====================================================
  // FEES FROM TRANSACTION API
  // =====================================================
 
  const processingFee = Number(
    transactionData.processingFee ??
    transactionData.processing_fee ??
    0
  );
 
  const gst = Number(
    transactionData.gst ?? 0
  );
 
  const otherCharges = Number(
    transactionData.otherCharges ??
    transactionData.other_charges ??
    0
  );
 
  const totalFees =
    processingFee + otherCharges;
 
  const totalFeesWithTax =
    totalFees + gst;
 
  // =====================================================
  // UI
  // =====================================================
 
  return (
    <div className="mx-auto w-full max-w-5xl pb-10">
 
      {/* BACK BUTTON */}
 
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/app/applications")}
        className="mb-4 px-2"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Applications
      </Button>
 
      {/* HEADER */}
 
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
 
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Loan Application Details
              </h1>
 
              <p className="mt-1 text-sm text-muted-foreground">
                View comprehensive details of this loan application.
              </p>
            </div>
 
            <Pill tone={getStatusTone(status)}>
              {status}
            </Pill>
 
          </div>
        </div>
      </div>
 
      {/* =====================================================
          LOAN DETAILS
          ===================================================== */}
 
      <div className="mt-5 rounded-xl border bg-card">
        <div className="grid grid-cols-1 p-4 sm:grid-cols-2 sm:p-6">
 
          {/* LEFT COLUMN */}
 
          <div className="space-y-4 pr-0 sm:pr-6">
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Application Number
              </span>
 
              <span className="text-sm font-medium">
                {applicationNumber}
              </span>
            </div>
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Loan Number
              </span>
 
              <span className="text-sm font-medium">
                {loanId}
              </span>
            </div>
 
            {/* <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Loan ID
              </span>
 
              <span className="text-sm font-medium">
                {loanId ?? "-"}
              </span>
            </div> */}
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Application Date
              </span>
 
              <span className="text-sm font-medium">
                {applicationDate}
              </span>
            </div>
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Purpose
              </span>
 
              <span className="text-sm font-medium">
                {purpose}
              </span>
            </div>
 
          </div>
 
          {/* RIGHT COLUMN */}
 
          <div className="mt-4 space-y-4 border-l-0 pl-0 sm:mt-0 sm:border-l sm:pl-6">
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Total Loan Amount
              </span>
 
              <span className="text-sm font-medium">
                {currency(Number(totalLoanAmount))}
              </span>
            </div>
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Approved Amount
              </span>
 
              <span className="text-sm font-medium text-success">
                {currency(Number(approvedAmount))}
              </span>
            </div>
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Interest Rate
              </span>
 
              <span className="text-sm font-medium">
                {interestRate}% p.a.
              </span>
            </div>
 
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Tenure
              </span>
 
              <span className="text-sm font-medium">
                {tenure} Months
              </span>
            </div>
 
           
 
          </div>
        </div>
      </div>
 
      {/* =====================================================
          TRANSACTION DETAILS
          ===================================================== */}
 
      <div className="mt-5 rounded-xl border bg-card">
 
        <div className="border-b px-6 py-4 sm:px-8">
          <h2 className="text-base font-semibold">
            Transaction Details (Disbursement)
          </h2>
 
          <p className="mt-1 text-xs text-muted-foreground">
            Loan disbursement transaction information.
          </p>
        </div>
 
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
 
            <thead>
              <tr className="border-b bg-muted/30" >
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Date
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Amount
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Transaction ID
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Payment Mode
                </th>
 
                {/* <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  To
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Bank
                </th> */}
 
              </tr>
            </thead>
 
            <tbody>
              {transaction ? (
                <tr className="border-b"   onClick={() =>
                    navigate(`/app/transactions/${transactionReference}`)
                  }>
 
                  <td className="px-4 py-3">
                    {formatDate(transactionDate)}
                  </td>
 
                 
                   <td
              className={`px-4 py-3 font-medium ${
                entityType === "debit"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {entityType === "credit" ? "+" : "-"}
              {currency(Math.abs(transactionAmount))}
            </td>
 
                  <td className="px-4 py-3 font-mono text-xs">
                    {transactionReference}
                  </td>
 
                  <td className="px-4 py-3">
                    {paymentMode}
                  </td>
 
                  {/* <td className="px-4 py-3">
                    {beneficiary}
                  </td>
 
                  <td className="px-4 py-3">
                    {bankName}
                  </td> */}
 
                </tr>
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-sm text-muted-foreground"
                  >
                    No transaction details available.
                  </td>
                </tr>
              )}
            </tbody>
 
          </table>
        </div>
      </div>
 
      {/* =====================================================
          FEES
          ===================================================== */}
 
      {/* <div className="mt-5 rounded-xl border bg-card">
 
        <div className="border-b px-6 py-4 sm:px-8">
          <h2 className="text-base font-semibold">
            Fees & Charges
          </h2>
        </div>
 
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
 
            <thead>
              <tr className="border-b bg-muted/30">
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Description
                </th>
 
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                  Amount (₹)
                </th>
 
              </tr>
            </thead>
 
            <tbody>
 
              <tr className="border-b">
                <td className="px-4 py-3">
                  Processing Fee
                </td>
 
                <td className="px-4 py-3 text-right">
                  {currency(processingFee)}
                </td>
              </tr>
 
              <tr className="border-b">
                <td className="px-4 py-3">
                  GST
                </td>
 
                <td className="px-4 py-3 text-right">
                  {currency(gst)}
                </td>
              </tr>
 
              <tr className="border-b">
                <td className="px-4 py-3">
                  Other Charges
                </td>
 
                <td className="px-4 py-3 text-right">
                  {currency(otherCharges)}
                </td>
              </tr>
 
              <tr className="bg-muted/20">
                <td className="px-4 py-3 font-semibold">
                  Total Fees + Tax
                </td>
 
                <td className="px-4 py-3 text-right font-bold text-success">
                  {currency(totalFeesWithTax)}
                </td>
              </tr>
 
            </tbody>
 
          </table>
        </div>
      </div> */}
 
      {/* =====================================================
          DOCUMENTS
          ===================================================== */}
 
      <div className="mt-5 rounded-xl border bg-card">
 
        <div className="border-b px-6 py-4 sm:px-8">
          <h2 className="text-base font-semibold">
            Digital Document & Signature Details
          </h2>
 
          <p className="mt-1 text-xs text-muted-foreground">
            Documents retrieved from DigiLocker.
          </p>
        </div>
 
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
 
            <thead>
              <tr className="border-b bg-muted/30">
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Document Type
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  File Name
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Signed By
                </th>
 
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                  Signed On
                </th>
 
              </tr>
            </thead>
 
            <tbody>
 
              {documents.length > 0 ? (
                documents.map((doc: any, index: number) => (
                  <tr
                    key={doc.id ?? index}
                    className="border-b"
                  >
 
                    <td className="px-4 py-3">
                      {doc.type ??
                        doc.documentType ??
                        doc.document_type ??
                        "-"}
                    </td>
 
                    <td className="px-4 py-3">
                      {doc.fileName ??
                        doc.file_name ??
                        doc.name ??
                        "-"}
                    </td>
 
                    <td className="px-4 py-3">
                      {doc.signedBy ??
                        doc.signed_by ??
                        "-"}
                    </td>
 
                    <td className="px-4 py-3">
                      {doc.signedOn ??
                        doc.signed_on ??
                        "-"}
                    </td>
 
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-sm text-muted-foreground"
                  >
                    No documents available.
                  </td>
                </tr>
              )}
 
            </tbody>
 
          </table>
        </div>
      </div>
 
      {/* =====================================================
          REPAYMENTS / EMI
          ===================================================== */}
 
      <div className="mt-5 rounded-xl border bg-card">
 
        <div className="px-6 py-4 sm:px-8">
          <h2 className="text-base font-semibold">
            Repayments / EMI
          </h2>
        </div>
 
        <div className="overflow-x-auto">
 
          <DataTable
            head={[
              "Loan",
              "Amount",
              "Due date",
              "Status",
            ]}
          >
 
            {repayment.length > 0 ? (
              repayment.map((item: any) => (
                <tr
                  key={item.id}
                  className="cursor-pointer transition-colors hover:bg-muted/50"
                  onClick={() =>
                    navigate(`/app/repayments/${item.id}`)
                  }
                >
 
                  <td className="px-4 py-3 text-muted-foreground">
                    {item.loan ??
                      item.loanNumber ??
                      item.loan_number ??
                      "-"}
                  </td>
 
                  <td className="px-4 py-3 font-medium text-foreground">
                    {currency (Number(item.amount || 0))}
                  </td>
                 
 
                  <td className="px-4 py-3 text-foreground">
                    {item.due ??
                      item.dueDate ??
                      item.due_date ??
                      "-"}
                  </td>
 
                  <td className="px-4 py-3">
                    <Pill tone={getStatusTone(item.status)}>
                      {item.status ?? "-"}
                    </Pill>
                  </td>
 
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                >
                  No repayment details available.
                </td>
              </tr>
            )}
 
          </DataTable>
 
        </div>
      </div>
 
      {/* =====================================================
          LOAN STATUS MESSAGE
          ===================================================== */}
 
      {loanId && (
        <div className="mt-5 rounded-xl border border-success/20 bg-success-soft px-6 py-4">
 
          <div className="flex items-center gap-3">
 
            <CheckCircle className="h-5 w-5 text-success" />
 
            <div>
              <p className="text-sm font-medium">
                Loan record is available.
              </p>
 
              <p className="text-xs text-muted-foreground">
                Loan ID: {loanId}
              </p>
            </div>
 
          </div>
        </div>
      )}
 
      {/* =====================================================
          ACTIONS
          ===================================================== */}
 
      <div className="mt-5 flex flex-wrap gap-3">
 
        <Button
          variant="outline"
          onClick={() => window.print()}
        >
          <FileText className="mr-2 h-4 w-4" />
          Download Application PDF
        </Button>
 
        <Button
          variant="outline"
          onClick={() => window.print()}
        >
          Print
        </Button>
 
      </div>
 
    </div>
  );
}
 
export default ApplicationDetails;