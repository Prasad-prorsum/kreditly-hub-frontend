
import { useEffect, useRef, useState } from "react";import {
  Search,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type DateFilter =
  | "this_week"
  | "this_month"
  | "last_3_months"
  | "last_year"
  | "next_month"
  | "next_year"
  | "custom";

export interface ApplicationFilters {
  search: string;
  startDate?: string;
  endDate?: string;
}

interface SearchFilterProps {
  onFiltersChange: (filters: ApplicationFilters) => void;
  totalRecords: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;

    showUpcomingFilters?: boolean;
      storageKey?: string;


}

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const subtractMonths = (date: Date, months: number) => {
  const result = new Date(date);
  const originalDay = result.getDate();

  result.setDate(1);
  result.setMonth(result.getMonth() - months);

  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();

  result.setDate(Math.min(originalDay, lastDay));

  return result;
};

const getDateRange = (
  filter: DateFilter,
  fromDate: string,
  toDate: string
) => {
  const today = new Date();
    if (filter === "next_month") {
    const start = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      1
    );

    const end = new Date(
      today.getFullYear(),
      today.getMonth() + 2,
      0
    );

    return {
      startDate: formatDate(start),
      endDate: formatDate(end),
    };
  }

  if (filter === "next_year") {
    const start = new Date(
      today.getFullYear() + 1,
      0,
      1
    );

    const end = new Date(
      today.getFullYear() + 1,
      11,
      31
    );

    return {
      startDate: formatDate(start),
      endDate: formatDate(end),
    };
  }

  if (filter === "custom") {
    if (!fromDate || !toDate) return null;

    return {
      startDate: fromDate,
      endDate: toDate,
    };
  }

  if (filter === "this_week") {
    const start = new Date(today);
    const day = (today.getDay() + 6) % 7;

    start.setDate(today.getDate() - day);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    return {
      startDate: formatDate(start),
      endDate: formatDate(end),
    };
  }

  if (filter === "this_month") {
    return {
      startDate: formatDate(
        new Date(today.getFullYear(), today.getMonth(), 1)
      ),
      endDate: formatDate(today),
    };
  }

  if (filter === "last_3_months") {
    return {
      startDate: formatDate(subtractMonths(today, 3)),
      endDate: formatDate(today),
    };
  }

  if (filter === "last_year") {
    return {
      startDate: formatDate(subtractMonths(today, 12)),
      endDate: formatDate(today),
    };
  }

  return null;
};


function SearchFilter({
  onFiltersChange,
  totalRecords,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  showUpcomingFilters = false,
  storageKey,
}: SearchFilterProps) {

  const [savedFilters] = useState(() => {
    if (!storageKey || typeof window === "undefined") return null;

    try {
      const saved = sessionStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [search, setSearch] = useState(savedFilters?.search ?? "");

  const [dateFilter, setDateFilter] = useState<DateFilter>(
    savedFilters?.dateFilter ?? "this_month"
  );

  const [fromDate, setFromDate] = useState(
    savedFilters?.fromDate ?? ""
  );

  const [toDate, setToDate] = useState(
    savedFilters?.toDate ?? ""
  );

  const isFirstRender = useRef(!savedFilters);

  // Keep selected filters when navigating between components
  useEffect(() => {
    if (!storageKey) return;

    sessionStorage.setItem(
      storageKey,
      JSON.stringify({
        search,
        dateFilter,
        fromDate,
        toDate,
      })
    );
  }, [storageKey, search, dateFilter, fromDate, toDate]);

const onFiltersChangeRef = useRef(onFiltersChange);

useEffect(() => {
  onFiltersChangeRef.current = onFiltersChange;
}, [onFiltersChange]);

useEffect(() => {
  const timer = setTimeout(() => {
    const range = getDateRange(dateFilter, fromDate, toDate);

    const newFilters: ApplicationFilters = {
      search: search.trim(),
      startDate: range?.startDate,
      endDate: range?.endDate,
    };

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    console.log("SearchFilter sending:", newFilters);
    onFiltersChangeRef.current(newFilters);
  }, 350);

  return () => clearTimeout(timer);
}, [search, dateFilter, fromDate, toDate]);

  const totalPages = Math.ceil(totalRecords / pageSize);

  const startRecord =
    totalRecords === 0
      ? 0
      : currentPage * pageSize + 1;

  const endRecord = Math.min(
    (currentPage + 1) * pageSize,
    totalRecords
  );
  useEffect(() => {
  console.log("Selected date filter:", dateFilter);
}, [dateFilter]);

useEffect(() => {
  console.log("SearchFilter mounted");

  return () => {
    console.log("SearchFilter unmounted");
  };
}, []);

  const clearFilters = () => {
    setSearch("");
    setDateFilter("this_month");
    setFromDate("");
    setToDate("");
    onPageChange(0);
  };

 const handleDateChange = (value: DateFilter) => {
  console.log("Date filter selected:", value);

  setDateFilter(value);
  setFromDate("");
  setToDate("");
  onPageChange(0);
};

  const hasActiveFilters =
    search !== "" ||
    dateFilter !== "this_month" ||
    fromDate !== "" ||
    toDate !== "";

  return (
    <div className="mb-5 flex flex-col gap-4 rounded-lg border border-border bg-card p-4">

      <div className="flex flex-col gap-3 md:flex-row md:items-center">

        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              onPageChange(0);
            }}
            placeholder="Search by ID, amount, status..."
            className="pl-9"
          />
        </div>

        <div className="relative w-full md:w-52">
          <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <select
            value={dateFilter}
            onChange={(e) =>
              handleDateChange(e.target.value as DateFilter)
            }
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm"
          >
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="last_3_months">Last 3 Months</option>
            <option value="last_year">Last Year</option>
            {showUpcomingFilters && (
  <>
    <option value="next_month">Upcoming Month</option>
    <option value="next_year">Next Year</option>
  </>
)}
            <option value="custom">Custom</option>
          </select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {dateFilter === "custom" && (
        <div className="flex flex-col gap-3 sm:flex-row">

          <div className="flex flex-1 flex-col gap-1">
            <label className="text-xs font-medium text-muted-foreground">
              From Date
            </label>

            <Input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => {
                setFromDate(e.target.value);
                onPageChange(0);
              }}
            />
          </div>

          <div className="flex flex-1 flex-col gap-1">
            <label className="text-xs font-medium text-muted-foreground">
              To Date
            </label>

            <Input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => {
                setToDate(e.target.value);
                onPageChange(0);
              }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">
            {startRecord}-{endRecord}
          </span>{" "}
          of{" "}
          <span className="font-medium text-foreground">
            {totalRecords}
          </span>{" "}
          records
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <span className="text-sm text-muted-foreground">
            Rows:
          </span>

          <select
            value={pageSize}
            onChange={(e) =>
              onPageSizeChange(Number(e.target.value))
            }
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage === 0 || totalRecords === 0}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <span className="min-w-20 text-center text-sm">
            Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              totalPages === 0 ||
              currentPage >= totalPages - 1
            }
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>

        </div>
      </div>
    </div>
  );
}

export { SearchFilter };
