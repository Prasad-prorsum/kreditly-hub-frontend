import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

import { Lender } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  Card,
  Loading,
  Meter,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";

import { ProfileProgress } from "../Profile/ProfileProgress";
import { Button } from "@/components/ui/button";

interface MatchedBorrower {
  id: string;
  borrower: string;
  entity: string;
  location: string;
  grade: string;
  matchScore: number;
  amount: number;
  rate: number;
  tenure: number;
  score: number;
  reason: string;
  tone: "success" | "warning" | "danger" | "info" | "primary";
}

function MatchedPage() {
  const [data, setData] = useState<MatchedBorrower[]>([]);
  const [loading, setLoading] = useState(true);

  // ============================
  // GET MATCHED BORROWERS
  // ============================
  const getMatchedBorrowers = async () => {
    try {
      setLoading(true);

      const response =
        await Lender.getMatchedBorrowers();

      console.log(
        "Matched borrowers API response ====>",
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
        "Get matched borrowers error ====>",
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
    getMatchedBorrowers();
  }, []);

  // ============================
  // LOADING
  // ============================
  if (loading) {
    return <Loading rows={3} />;
  }

  return (
    <div>
      <PageHeader
        title="Matched borrowers"
        subtitle="Ranked by how well each request fits your ticket size, tenure and risk band."
      />

      {data.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-muted-foreground">
            No matched borrowers available.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {data.map((m) => (
            <Card key={m.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {m.borrower}
                  </p>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {m.id} · {m.entity} · {m.location}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Pill tone={m.tone}>
                    Grade {m.grade}
                  </Pill>

                  <Pill tone="primary">
                    <Sparkles className="h-3 w-3" />
                    {m.matchScore}% match
                  </Pill>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Amount
                  </p>

                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {currency(m.amount)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Rate
                  </p>

                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {m.rate}%
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Tenure
                  </p>

                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {m.tenure} mo
                  </p>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Score
                  </p>

                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {m.score}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                Why matched: {m.reason}
              </p>

              <div className="mt-3">
                <Meter
                  value={m.matchScore}
                  tone={m.tone}
                />
              </div>

              <div className="mt-5">
                <Button asChild size="sm">
                  <Link
                    to={`/app/opportunities/${m.id}`}
                  >
                    View borrower details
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

function Matched() {
  useEffect(() => {
    document.title =
      "Matched borrowers — Kreditly";
  }, []);

  return (
    <ProfileProgress feature="Matched borrowers">
      <MatchedPage />
    </ProfileProgress>
  );
}

export default Matched;