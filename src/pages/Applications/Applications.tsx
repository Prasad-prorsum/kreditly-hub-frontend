
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  SearchFilter,
  type ApplicationFilters,
} from "@/CoreComponents/SearchFilter";

import { useSession } from "@/Store/session";

import {
  organizationLoanPurposes,
  individualLoanPurposes,
  currency,
} from "@/StaticData/static-data";

import {
  DataTable,
  Loading,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

import { Applications } from "@/AxiosService/Apiservice";
import { formatDate } from "@/CoreComponents/dateUtils";

function ApplicationsPage() {
  const navigate = useNavigate();
  const { session } = useSession();

  const [entity] = useState("individual");

  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Server-side pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Server-side filters
  const [filters, setFilters] = useState<ApplicationFilters>({
    search: "",
    startDate: undefined,
    endDate: undefined,
  });

  const loanPurposes =
    entity === "individual"
      ? individualLoanPurposes
      : organizationLoanPurposes;

  useEffect(() => {
    document.title = "My applications — Kreditly";
  }, []);

  // Receive filters from SearchFilter
 const handleFiltersChange = useCallback(
  (newFilters: ApplicationFilters) => {
    console.log("Applications received filters:", newFilters);

    setFilters(newFilters);
    setCurrentPage(0);
  },
  []
);


  // Load only the required page from backend
  useEffect(() => {
    if (!session?.activeRole || !session?.userId) {
      return;
    }

    let isActive = true;

    const loadApplications = async () => {
      try {
        setLoading(true);

        const response = await Applications.getApplications({
          userId: session.userId,
          search: filters.search || undefined,
          page: currentPage,
          size: pageSize,
          startDate: filters.startDate || undefined,
          endDate: filters.endDate || undefined,
        });

        if (!isActive) return;

        console.log("Applications API response:", response);
        if (response.status === true) {
  const applicationList = Array.isArray(response.data?.content)
    ? response.data.content
    : [];

  setApplications(applicationList);

  // Important: use totalElements, NOT applicationList.length
  setTotalRecords(response.data?.totalElements ?? 0);
}else {
          setApplications([]);
          setTotalRecords(0);
        }
      } catch (error) {
        if (!isActive) return;

        console.error("Applications API error:", error);
        setApplications([]);
        setTotalRecords(0);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadApplications();

    return () => {
      isActive = false;
    };
  }, [session?.userId, session?.activeRole, filters, currentPage, pageSize]);

  const getStatusTone = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "neutral";
      case "SUBMITTED":
        return "success";
      case "PENDING":
        return "info";
      case "UNDER REVIEW":
        return "warning";
      case "REJECTED":
        return "danger";
      default:
        return "info";
    }
  };

  if (!session?.activeRole) {
    return null;
  }
  console.log("Applications rendered in UI:", applications.length);
console.log(
  "Rendered application IDs:",
  applications.map((a) => a.id)
);

  return (
    <div>
      <PageHeader
        title="My applications"
        subtitle="Every application, its stage and outcome."
      />

      <SearchFilter
        onFiltersChange={handleFiltersChange}
        totalRecords={totalRecords}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(0);
        }}
      />

      {loading ? (
        <Loading rows={6} />
      ) : (
       <DataTable
  head={[
    "Application Id",
    "Purpose",
    "Tenure",
    "Amount",
    "Submitted At",
    "Status",
    "Actions",
  ]}
>
  {applications.map((a) => (
    <tr key={a.id}>
      <td className="px-4 py-3 font-medium text-foreground">
        {a.id}
      </td>

      <td className="px-4 py-3 text-foreground">
        {loanPurposes.find((p) => p.value === a.purpose)?.label || a.purpose}
      </td>

      <td className="px-4 py-3 text-muted-foreground">
        {a.tenure} mo
      </td>

      <td className="px-4 py-3 text-foreground">
        {currency(Number(a.amount))}
      </td>

      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(a.submitted)}
      </td>

      <td className="px-4 py-3">
        <Pill tone={getStatusTone(a.status)}>
          {a.status}
        </Pill>
      </td>

      <td className="px-4 py-3">
        {a.status !== "UNDER REVIEW" &&
          a.status !== "PENDING" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/app/application/${a.id}`)}
            >
              <FileText className="mr-2 h-4 w-4" />
              View
            </Button>
          )}
      </td>
    </tr>
  ))}
</DataTable>
      )}
    </div>
  );
}

export default ApplicationsPage;
