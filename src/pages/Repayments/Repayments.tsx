// pages/Repayments.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CreditCard, FileText } from "lucide-react";

import { currency } from "@/StaticData/static-data";

import { SearchFilter } from "@/CoreComponents/SearchFilter";

import {
  DataTable,
  Loading,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";
import { Repayment } from "@/AxiosService/Apiservice";
import { useSession } from "@/Store/session";
import { formatDate } from "@/CoreComponents/dateUtils";

interface RepaymentItem {
  id: string;
  loan: string;
  loanId: string;
  amount: number;
  due: string;
   search: string;
  startDate: string;
  endDate: string;
  status: "Upcoming" | "Paid" | "Overdue";
  transactionId?: string;
}

interface RepaymentFilters {
  search: string;
  startDate: string;
  endDate: string;
}
function RepaymentsPage() {
  const navigate = useNavigate();
  const { session, userId: currentUserId } = useSession();

  const userId =
    currentUserId || session?.userId || "KRT-1";

  const [repayments, setRepayments] = useState<RepaymentItem[]>(
    []
  );

  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(0);
const [pageSize, setPageSize] = useState(10);
const today = new Date();

const [filters, setFilters] = useState<RepaymentFilters>({
  search: "",
  startDate: new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  ).toLocaleDateString("en-CA"),
  endDate: today.toLocaleDateString("en-CA"),
});
const [totalRecords, setTotalRecords] = useState(0);

const [filteredRepayments, setFilteredRepayments] =
  useState<RepaymentItem[]>([]);

  // ============================
  // GET REPAYMENTS
  // ============================

 const getRepayments = async (
  id: string,
  startDate?: string,
  endDate?: string,
  search = "",
  page = 0,
  size = 10
) => {
  if (startDate && endDate && startDate > endDate) {
    toast.error("From date cannot be after To date");
    return;
  }

  try {
    setLoading(true);

    const response = await Repayment.getRepayment({
      userId: id,
      fromDate: startDate,
      toDate: endDate,
      page,
      size,
    });

    console.log("Repayments response ====>", response);

    if (response?.status === true) {
      const repaymentList = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.content)
          ? response.data.content
          : [];

      setRepayments(repaymentList);
      setFilteredRepayments(repaymentList);

      setTotalRecords(
  response.pagination?.totalElements ?? 0
);
    } else {
      toast.error(response?.message || "Failed to get repayments");
      setRepayments([]);
      setFilteredRepayments([]);
      setTotalRecords(0);
    }
  } catch (error: any) {
    console.error("Get repayments error:", error);
    toast.error(error?.message || "Failed to get repayments");

    setRepayments([]);
    setFilteredRepayments([]);
    setTotalRecords(0);
  } finally {
    setLoading(false);
  }
};
  // ============================
  // LOAD DATA
  // ============================
useEffect(() => {
  document.title = "Repayments / EMI — Kreditly";

  if (!userId) return;

  getRepayments(
    userId,
    filters.startDate,
    filters.endDate,
    filters.search,
    currentPage,
    pageSize
  );
}, [userId, filters, currentPage, pageSize]);

  // ============================
  // MAKE PAYMENT
  // ============================
  const handleMakePayment = (
    repayment: RepaymentItem
  ) => {
    console.log(
      "Payment repayment ====>",
      repayment
    );

    navigate(`/app/payment/${repayment.loanId}`, {
      state: {
        repaymentId: repayment.id,
        loanNumber: repayment.loan,
        amount: repayment.amount,
      },
    });
  };

  // ============================
  // VIEW RECEIPT
  // ============================
  const handleViewReceipt = (
    transactionId: string
  ) => {
    if (!transactionId) {
      toast.error(
        "Transaction details are not available"
      );
      return;
    }

    console.log(
      "Transaction ID ====>",
      transactionId
    );

    navigate(
      `/app/transactions/${transactionId}`
    );
  };

  // ============================
  // STATUS TONE
  // ============================
  const getStatusTone = (
    status: RepaymentItem["status"]
  ) => {
    switch (status) {
      case "Paid":
        return "success";

      case "Upcoming":
        return "warning";

      case "Overdue":
        return "danger";

      default:
        return "info";
    }
  };

  // ============================
  // LOADING
  // ============================
  

  // ============================
  // CALCULATIONS
  // ============================
  const rows = repayments ?? [];

  const upcoming = rows.filter(
    (repayment) =>
      repayment.status === "Upcoming"
  );

  const paid = rows.filter(
    (repayment) =>
      repayment.status === "Paid"
  );

  const dueThisMonth = upcoming.reduce(
    (total, repayment) =>
      total + Number(repayment.amount || 0),
    0
  );

  // ============================
  // UI
  // ============================
  return (
    <div>
      <PageHeader
        title="Repayments / EMI"
        subtitle="Auto-debit schedule across all your loans."
      />

      {/* ============================
          STATISTICS
      ============================ */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Upcoming instalments"
          value={String(upcoming.length)}
          tone="info"
        />

        <Stat
          label="Due this month"
          value={currency(dueThisMonth)}
          tone="warning"
        />

        <Stat
          label="Instalments paid"
          value={String(paid.length)}
          tone="success"
        />
      </div>


    <SearchFilter
  onFiltersChange={(newFilters) => {
    setFilters((prev) => {
      if (
        prev.search === newFilters.search &&
        prev.startDate === newFilters.startDate &&
        prev.endDate === newFilters.endDate
      ) {
        return prev;
      }

      return newFilters;
    });

    setCurrentPage(0);
  }}
  totalRecords={totalRecords}
  currentPage={currentPage}
  pageSize={pageSize}
  onPageChange={setCurrentPage}
  showUpcomingFilters
    storageKey="repayments-search-filters"

  onPageSizeChange={(size) => {
    setPageSize(size);
    setCurrentPage(0);
    
  }}
/>

      {/* ============================
          REPAYMENTS TABLE
      ============================ */}
      <div className="mt-6">
  {loading ? (
    <Loading rows={4} />
  ) : (
    <DataTable
      head={[
        "Loan",
        "Amount",
        "Due date",
        "Status",
        "Action",
      ]}
    >
          {filteredRepayments.map((repayment) => (
            <tr
              key={repayment.id}
              className="cursor-pointer transition-colors hover:bg-muted/50"
              onClick={() =>
                (
                  console.log(repayment.id),
                  navigate(
                    `/app/repayments/${repayment.id}`
                  )
                )
              }
            >
              {/* Loan */}
              <td className="px-4 py-3 text-muted-foreground">
                {repayment.loan || repayment.loanId}
              </td>

              {/* Amount */}
              <td className="px-4 py-3 font-medium text-foreground">
                {currency(
                  Number(repayment.amount || 0)
                )}
              </td>

              {/* Due Date */}
              <td className="px-4 py-3 text-foreground">
                {formatDate(repayment.due)}
              </td>

              {/* Status */}
              <td className="px-4 py-3">
                <Pill
                  tone={getStatusTone(
                    repayment.status
                  )}
                >
                  {repayment.status}
                </Pill>
              </td>

              {/* Action */}
              <td
                className="px-4 py-3"
                onClick={(event) =>
                  event.stopPropagation()
                }
              >
                {repayment.status === "Upcoming" ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleMakePayment(repayment)
                    }
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    Make Payment
                  </Button>
               ) : repayment.status === "Paid" ? (
  <Button
    variant="ghost"
    size="sm"
    onClick={() => {
      console.log("Repayment Object:", repayment);
      console.log("Transaction ID:", repayment.transactionId);

      handleViewReceipt(repayment.transactionId || "");
    }}
  >
    <FileText className="mr-2 h-4 w-4" />
    View Receipt
  </Button>

                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleMakePayment(repayment)
                    }
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    Make Payment
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
          )}

      </div>
  
</div>
  
  );
}

export default RepaymentsPage;