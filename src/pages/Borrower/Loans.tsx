import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Borrower } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  Card,
  Loading,
  Meter,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";

import { ActiveLoanSearch } from "@/CoreComponents/ActiveLoanSearch";
import type { ApplicationFilters } from "@/CoreComponents/SearchFilter";

import { useSession } from "@/Store/session";
import { NoDataFound } from "@/CoreComponents/NoDataFound";

interface ActiveLoanFilters {
  search: string;
  startDate: string;
  endDate: string;
}

const getCurrentMonthRange = () => {
  const today = new Date();

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return {
    startDate: formatDate(
      new Date(today.getFullYear(), today.getMonth(), 1)
    ),
    endDate: formatDate(today),
  };
};

function LoansPage() {
  const navigate = useNavigate();

  const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId || "KRT-1";

  const initialDateRange = getCurrentMonthRange();

  const [data, setData] = useState<any[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);

  
  

  

  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [filters, setFilters] = useState<ActiveLoanFilters>({
    search: "",
    startDate: initialDateRange.startDate,
    endDate: initialDateRange.endDate,
  });
  const [searchTerm, setSearchTerm] = useState("");


  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const handleFiltersChange = useCallback(
    (newFilters: ApplicationFilters) => {
      setFilters((previous) => {
        const nextFilters = {
          search: newFilters.search,
          startDate: newFilters.startDate || "",
          endDate: newFilters.endDate || "",
        };
//         const nextFilters = {
//   search: newFilters.search,
//   fromDate: newFilters.startDate || "",
//   toDate: newFilters.endDate || "",
// };

        if (
          previous.search === nextFilters.search &&
          previous.startDate === nextFilters.startDate &&
          previous.endDate === nextFilters.endDate
        ) {
          return previous;
        }

        return nextFilters;
      });

      setCurrentPage(0);
    },
    []
  );

const getBorrowerLoans = useCallback(async () => {
  try {
    setIsLoading(true);

    const response = await Borrower.getActiveLoans({
      userId,
      search: searchTerm.trim() || undefined,
      page: currentPage,
      size: pageSize,
      sortBy: "outstanding",
      sortDirection: "DESC",
    });

    console.log("Borrower active loans response ====>", response);
    
    

    if (response?.status === true) {
      const result = response.data;

      const loans = Array.isArray(result)
        ? result
        : Array.isArray(result?.content)
          ? result.content
          : Array.isArray(result?.data)
            ? result.data
            : [];

      setData(loans);

      setTotalRecords(
        Number(
          result?.totalElements ??
            result?.pagination?.totalElements ??
            result?.data?.totalElements ??
            loans.length
        )
      );
    } else {
      setData([]);
      setTotalRecords(0);
    }
  } catch (error) {
    console.error("Borrower active loans error ====>", error);
    setData([]);
    setTotalRecords(0);
  } finally {
    setIsLoading(false);
    setHasLoadedOnce(true);
  }
}, [userId, searchTerm, currentPage, pageSize]);
  useEffect(() => {
    document.title = "Active loans — Kreditly";
  }, []);

  useEffect(() => {
    if (userId) {
      getBorrowerLoans();
    }
  }, [userId, getBorrowerLoans]);

  // Only show the full-page loader on the initial request.
  // This prevents SearchFilter from unmounting during later API calls.
  if (!hasLoadedOnce) {
    return <Loading />;
  }
  

  return (
    <div>
      <PageHeader
        title="Active loans"
        subtitle="Balance, rate and repayment progress per loan."
      />

      <div className="mt-6">
  <ActiveLoanSearch
  onSearchChange={(search) => {
    setSearchTerm(search);
    setCurrentPage(0);
  }}
/>
</div>

      {isLoading && (
        <p className="mb-3 text-sm text-muted-foreground">
          Updating active loans...
        </p>
      )}

      {data.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {data.map((l) => (
            
            
            <Card
              key={l.id}
              onClick={() => {
                console.log("Selected Application ID ====>", l.id);
                navigate(`/app/application/${l.id}`);
              }}
              
              className="group flex min-h-[340px] cursor-pointer flex-col justify-between border border-border/70 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Loan ID
                  </p>
                  

                  <h3 className="mt-1 truncate text-sm font-bold text-foreground">
                    {l.id}
                  </h3>

                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    Lender: {l.lender}
                  </p>
                </div>

                <Pill tone="success">{l.rate}% p.a.</Pill>
              </div>

              <div className="mt-4 rounded-lg border border-success/10 bg-success/10 px-3 py-3 text-success">
                <p className="text-xs text-muted-foreground">
                  Outstanding balance
                </p>

                <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                  {currency(l.outstanding)}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-y-4">
                <Item label="Principal" value={currency(l.principal)} />
                <Item label="Monthly EMI" value={currency(l.emi)} />
                <Item label="Next payment" value={l.nextDue || "-"} />
                <Item label="Interest rate" value={`${l.rate}% p.a.`} />
              </div>

              <div className="mt-4 border-t border-border pt-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Repayment progress
                  </span>

                  

                  <span className="text-xs font-semibold text-primary">
                    {l.total > 0
                      ? Math.round((l.paid / l.total) * 100)
                      : 0}
                    %
                  </span>
                </div>
                


                <Meter
                  value={
                    l.total > 0 ? (l.paid / l.total) * 100 : 0
                  }
                  tone={l.tone}
                />

                <p className="mt-2 text-[11px] text-muted-foreground">
                  {l.paid} of {l.total} EMIs paid
                </p>
              </div>
              

              <div
  className="mt-5 flex items-center justify-between border-t border-border pt-4 cursor-pointer"
  onClick={() => navigate(`/app/application/${l.applicationid}`)}
>
  <span className="text-xs text-muted-foreground">
    Application ID: {l.applicationid}
  </span>

  <span className="flex items-center gap-1 text-sm font-semibold text-primary">
    View application
    <span className="transition-transform group-hover:translate-x-1">
      →
    </span>
  </span>
</div>
            </Card>
          ))}
        </div>
      ) : (
        <NoDataFound
  title="No active loans found"
  description="No active loans match your search."
/>
      )}
    </div>
  );
}

function Item({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>

      <p className="mt-0.5 font-medium text-foreground">{value}</p>
    </div>
  );
}

export default LoansPage;