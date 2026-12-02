
import { useNavigate } from "react-router-dom";
import { DataTable, Pill } from "@/CoreComponents/primitives";
import { currency } from "@/StaticData/static-data";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { formatDate } from "@/CoreComponents/dateUtils";
import { SearchFilter, type ApplicationFilters } from "@/CoreComponents/SearchFilter";

interface Transaction {
  id: string;
  date: string;
  desc: string;
  role: "borrower" | "lender";
  amount: number;
  status: string;
  tone?: string;
  loanId?: string;
  applicationId?: string;
  lenderName?: string;
  entityType?: "credit" | "debit";
}

interface TransactionTableProps {
  transactions: Transaction[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  onFiltersChange: (filters: ApplicationFilters) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onTransactionClick?: (transactionId: string) => void;
}

export function TransactionTable({
  transactions,
  totalRecords,
  currentPage,
  pageSize,
  onFiltersChange,
  onPageChange,
  onPageSizeChange,
  onTransactionClick,
}: TransactionTableProps) {
  const navigate = useNavigate();

  const getStatusTone = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
        return "success";
      case "FAILED":
        return "danger";
      case "PENDING":
        return "info";
      default:
        return "info";
    }
  };

  const handleTransactionClick = (transactionId: string) => {
    if (onTransactionClick) {
      onTransactionClick(transactionId);
    } else {
      navigate(`/app/transactions/${transactionId}`);
    }
  };

  return (
    <div className="mt-4">
      <SearchFilter
        totalRecords={totalRecords}
        currentPage={currentPage}
        pageSize={pageSize}
        onFiltersChange={onFiltersChange}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <DataTable
        head={[
          "Reference",
          "Description",
          "Date",
          "Amount",
          "Status",
          "Action",
        ]}
      >
        {transactions.map((t) => (
          <tr key={t.id}>
            <td className="px-4 py-3 font-medium text-foreground">
              {t.transactionId}
            </td>

            <td className="px-4 py-3 text-muted-foreground">
              {t.description}
            </td>

            <td className="px-4 py-3 text-muted-foreground">
              {formatDate(t.createdAt)}
            </td>

            <td
              className={`px-4 py-3 font-medium ${
                t.entityType === "debit"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {t.entityType === "credit" ? "+" : "-"}
              {currency(Math.abs(t.amount))}
            </td>

            <td className="px-4 py-3">
              <Pill tone={getStatusTone(t.status)}>
                {t.status.toUpperCase()}
              </Pill>
            </td>

            <td className="px-4 py-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleTransactionClick(t.transactionId)}
              >
                <FileText className="h-4 w-4" />
                View
              </Button>
            </td>
          </tr>
        ))}

        {transactions.length === 0 && (
          <tr>
            <td
              colSpan={6}
              className="px-4 py-8 text-center text-muted-foreground"
            >
              No transactions found.
            </td>
          </tr>
        )}
      </DataTable>
    </div>
  );
}
