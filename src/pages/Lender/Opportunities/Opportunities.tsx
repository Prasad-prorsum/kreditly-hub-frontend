import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";

import { Lender } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  Card,
  Loading,
  Meter,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";



import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileProgress } from "@/pages/Profile/ProfileProgress";

interface Opportunity {
  id: string;
  borrower: string;
  entity: string;
  location: string;
  grade: string;
  amount: number;
  rate: number;
  tenure: number;
  score: number;
  purpose: string;
  funded: number;
  tone:
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "primary";
}

function OpportunitiesPage() {
  const [data, setData] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [grade, setGrade] = useState<string>("all");

  // ============================
  // GET OPPORTUNITIES
  // ============================
  const getOpportunities = async () => {
    try {
      setLoading(true);

      const response =
        await Lender.getOpportunities();

      console.log(
        "Opportunities response ====>",
        response
      );

      if (response?.status === true) {
        setData(
          Array.isArray(response.data)
            ? response.data
            : []
        );
      } else {
        setData([]);
      }
    } catch (error) {
      console.log(
        "Get opportunities error ====>",
        error
      );

      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // LOAD DATA
  // ============================
  useEffect(() => {
    getOpportunities();
  }, []);

  // ============================
  // LOADING
  // ============================
  if (loading) {
    return <Loading rows={4} />;
  }

  // ============================
  // FILTER DATA
  // ============================
  const list = data.filter((o) => {
    const searchText = q.toLowerCase();

    const matchesGrade =
      grade === "all" || o.grade === grade;

    const matchesSearch =
      o.borrower
        .toLowerCase()
        .includes(searchText) ||
      o.purpose
        .toLowerCase()
        .includes(searchText);

    return matchesGrade && matchesSearch;
  });

  return (
    <div>
      <PageHeader
        title="Browse opportunities"
        subtitle="Every listing is KYC verified and risk graded. Fund partially or in full."
      />

      {/* ============================
          SEARCH / FILTER
      ============================ */}

      <Card className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={q}
              onChange={(e) =>
                setQ(e.target.value)
              }
              placeholder="Search borrower or purpose"
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["all", "A", "B", "C"].map((g) => (
              <Button
                key={g}
                size="sm"
                variant={
                  grade === g
                    ? "default"
                    : "outline"
                }
                onClick={() => setGrade(g)}
              >
                {g === "all"
                  ? "All grades"
                  : `Grade ${g}`}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* ============================
          OPPORTUNITIES
      ============================ */}

      {list.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-muted-foreground">
            No opportunities found.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((o) => (
            <Card key={o.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {o.borrower}
                  </p>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {o.id} · {o.entity} · {o.location}
                  </p>
                </div>

                <Pill tone={o.tone}>
                  Grade {o.grade}
                </Pill>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <Field
                  label="Amount"
                  value={currency(o.amount)}
                />

                <Field
                  label="Rate"
                  value={`${o.rate}%`}
                />

                <Field
                  label="Tenure"
                  value={`${o.tenure} mo`}
                />

                <Field
                  label="Score"
                  value={String(o.score)}
                />
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                {o.purpose}
              </p>

              <div className="mt-3">
                <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                  <span>Funded</span>

                  <span className="font-medium text-foreground">
                    {o.funded}%
                  </span>
                </div>

                <Meter
                  value={o.funded}
                  tone={o.tone}
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link
                    to={`/app/opportunities/${o.id}`}
                  >
                    Borrower details
                  </Link>
                </Button>

                <Button
                  asChild
                  size="sm"
                  variant="outline"
                >
                  <Link
                    to={`/app/opportunities/${o.id}`}
                  >
                    Invest / fund
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-0.5 font-medium text-foreground">
        {value}
      </p>
    </div>
  );
}

function Opportunities() {
  useEffect(() => {
    document.title =
      "Browse opportunities — Kreditly";
  }, []);

  return (
    <ProfileProgress feature="Browsing lending opportunities">
      <OpportunitiesPage />
    </ProfileProgress>
  );
}

export default Opportunities;