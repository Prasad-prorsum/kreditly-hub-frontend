// pages/Transactions.tsx

import { useCallback, useEffect, useState } from "react";

import type { ApiResponse, TransactionQueryParams } from "@/AxiosService/Apiservice";
import { Transcations } from "@/AxiosService/Apiservice";
import { currency, type Role } from "@/StaticData/static-data";

// import type { ApplicationFilters } from "@/CoreComponents/SearchFilter";

import {
  Loading,
  PageHeader,
  Stat,
} from "@/CoreComponents/primitives";

import { TransactionTable } from "./TransactionTable";
import { useSession } from "@/Store/session";

interface Transaction {
  id: string;
  amount: number;
  role: string;
  status: string;
  desc: string;
  date: string;
  loanId?: string;
  applicationId?: string;
  lenderName?: string;
  entityType?: "credit" | "debit";
}
interface TransactionStats {
  totalCredits: number;
  totalDebits: number;
  entries: number;
}

interface TransactionData {
  stats: TransactionStats;
  transactions: Transaction[];
}

function TransactionsPage() {
  const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId || "KRT-1";

  const [data, setData] = useState<TransactionData>({
    stats: {
      totalCredits: 0,
      totalDebits: 0,
      entries: 0,
    },
    transactions: [],
  });

 const [filters, setFilters] = useState<TransactionQueryParams>({
  search: "",
  fromDate: "",
  toDate: "",
});

const [currentPage, setCurrentPage] = useState(0);
const [pageSize, setPageSize] = useState(10);
const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);


  const [filter, setFilter] =
    useState<Role | "all">("all");

  // ============================
  // GET TRANSACTIONS
  // ============================
  
const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const handleFiltersChange = useCallback(
  (newFilters: ApplicationFilters) => {
    const next = {
      search: newFilters.search,
      fromDate: newFilters.startDate || "",
      toDate: newFilters.endDate || "",
    };

    setFilters((prev) => {
      if (
        prev.search === next.search &&
        prev.fromDate === next.fromDate &&
        prev.toDate === next.toDate
      ) {
        return prev;
      }

      return next;
    });

    setCurrentPage(0);
  },
  []
);
const { search, fromDate, toDate } = filters;

const getTransactions = useCallback(async () => {
  try {
    setIsLoading(true);

    const response = await Transcations.getTransactions({
      userId,
      search: search || undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      page: currentPage,
      size: pageSize,
    });

    console.log("Transactions API response:", response);

    if (response?.status === true) {
      const result = response.data;

      const transactionPage =
    result?.["data "] ?? result?.data;

  const transactionList = Array.isArray(transactionPage?.content)
    ? transactionPage.content
    : [];

      setData({
        stats: {
          totalCredits: Number(result?.stats?.credits ?? 0),
          totalDebits: Number(result?.stats?.debits ?? 0),
          entries: Number(result?.stats?.totalTransactions ?? 0),
        },
        transactions: transactionList,
      });

      setTotalRecords(
        Number(result?.pagination?.totalElements ?? transactionList.length)
      );
    } else {
      setData({
        stats: {
          totalCredits: 0,
          totalDebits: 0,
          entries: 0,
        },
        transactions: [],
      });

      setTotalRecords(0);
    }
  } catch (error) {
    console.error("Transactions error:", error);
  } finally {
    setIsLoading(false);
    setHasLoadedOnce(true);
  }
}, [userId, search, fromDate, toDate, currentPage, pageSize]);

useEffect(() => {
  document.title = "Transactions — Kreditly";
  getTransactions();
}, [getTransactions]);

if (!hasLoadedOnce) {
  return <Loading rows={6} />;
}
  // ============================
  // LOADING
  // ============================

  // ============================
  // FILTER TRANSACTIONS
  // ============================
  const list = data.transactions.filter(
    (transaction) =>
      filter === "all" ||
      transaction.role === filter
  );

  // ============================
  // STATS
  // ============================
  const credits = data.stats.totalCredits;

  const debits = data.stats.totalDebits;

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="A single ledger for disbursals, EMIs, funding and repayment credits."
      />

      {/* ============================
          STATISTICS
      ============================ */}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Total credits"
          value={currency(credits)}
          tone="success"
        />

        <Stat
          label="Total debits"
          value={currency(debits)}
          tone="danger"
        />

        <Stat
          label="Entries"
          value={String(data.stats.entries)}
          tone="info"
        />
      </div>

      {/* ============================
          TRANSACTION TABLE
      ============================ */}

      <div className="mt-6">
 <TransactionTable
  transactions={list}
  totalRecords={totalRecords}
  currentPage={currentPage}
  pageSize={pageSize}
  onFiltersChange={handleFiltersChange}
  onPageChange={setCurrentPage}
  onPageSizeChange={(size) => {
    setPageSize(size);
    setCurrentPage(0);
  }}
/>
</div>
    </div>
  );                 
}

export default TransactionsPage;