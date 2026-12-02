
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  PieChart,
} from "lucide-react";

import { Lender } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  Card,
  Loading,
  Meter,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";

import { ProfileProgress } from "../Profile/ProfileProgress";

function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const getLenderAnalytics = async () => {
    try {
      setLoading(true);

      const response =
        await Lender.getAnalytics();

      console.log(
        "Lender Analytics ====>",
        response
      );

      if (response?.status === true) {
        setData(response.data);
      } else {
        setData(null);
      }
    } catch (error) {
      console.log(
        "Get lender analytics error ====>",
        error
      );

      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLenderAnalytics();
  }, []);

  if (loading) {
    return <Loading rows={4} />;
  }

  if (!data) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Unable to load lender analytics.
      </div>
    );
  }

  const s = data.summary;
  const eligibility = data.eligibility;

  return (
    <div>
      <PageHeader
        title="Risk & analytics"
        subtitle="How your capital is deployed, what it earns and where the risk sits."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Deployed"
          value={currency(s.totalLent)}
          tone="primary"
        />

        <Stat
          label="Expected returns"
          value={currency(s.expectedReturns)}
          tone="success"
        />

        <Stat
          label="Average yield"
          value={`${s.avgYield}%`}
          tone="info"
        />

        <Stat
          label="Capacity used"
          value={`${s.capacityUsed}%`}
          tone="warning"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-sm font-semibold text-foreground">
            Deployment vs returns (₹ Cr)
          </p>

          <div className="mt-6 flex items-end gap-3 sm:gap-6">
            {data.portfolioPerformance.map(
              (m: any) => (
                <div
                  key={m.month}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <div className="flex h-44 w-full items-end justify-center gap-1">
                    <div
                      className="w-1/3 rounded-t bg-primary"
                      style={{
                        height: `${(m.deployed / 5) * 100}%`,
                      }}
                    />

                    <div
                      className="w-1/3 rounded-t bg-success"
                      style={{
                        height: `${Math.max(
                          4,
                          (m.returns / 5) * 100
                        )}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs text-muted-foreground">
                    {m.month}
                  </span>
                </div>
              )
            )}
          </div>

          <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-3 rounded bg-primary" />
              Deployed
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-2 w-3 rounded bg-success" />
              Returns
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />

            <p className="text-sm font-semibold text-foreground">
              Risk distribution
            </p>
          </div>

          <ul className="mt-4 space-y-4">
            {data.riskDistribution.map(
              (r: any) => (
                <li key={r.band}>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      {r.band}
                    </span>

                    <span className="font-medium text-foreground">
                      {r.share}%
                    </span>
                  </div>

                  <Meter
                    value={r.share}
                    tone={r.tone}
                  />
                </li>
              )
            )}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            Lending eligibility
          </p>

          <Pill tone="primary">
            {eligibility.band}
          </Pill>
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          Your eligibility sets the maximum you can lend at any time.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Stat
            label="Maximum capacity"
            value={currency(eligibility.capacity)}
            tone="info"
          />

          <Stat
            label="Deployed"
            value={currency(eligibility.deployed)}
            tone="primary"
          />

          <Stat
            label="Available to lend"
            value={currency(
              eligibility.capacity -
                eligibility.deployed
            )}
            tone="success"
          />
        </div>

        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {eligibility.checks.map(
            (c: any) => (
              <li
                key={c.label}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                {c.done ? (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                ) : (
                  <Circle className="h-4 w-4 text-warning" />
                )}

                {c.label}
              </li>
            )
          )}
        </ul>
      </Card>
    </div>
  );
}

function Analytics() {
  useEffect(() => {
    document.title = "Risk & analytics — Kreditly";
  }, []);

  return (
    <ProfileProgress feature="Risk and analytics">
      <AnalyticsPage />
    </ProfileProgress>
  );
}

export default Analytics;