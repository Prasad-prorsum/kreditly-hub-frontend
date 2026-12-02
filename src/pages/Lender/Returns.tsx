import { useEffect, useState } from "react";

import { Lender } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  Card,
  DataTable,
  Loading,
  Meter,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";

import { ProfileProgress } from "../Profile/ProfileProgress";

interface ReturnItem {
  id: string;
  period: string;
  principal: number;
  interest: number;
  total: number;
  tone: "success" | "warning" | "danger" | "info" | "primary";
}

interface ReturnSummary {
  principalRepaid: number;
  interestEarned: number;
  totalReceived: number;
}

interface ReturnsData {
  summary: ReturnSummary;
  monthlyInflow: ReturnItem[];
  maxMonthlyInflow: number;
}

interface PortfolioItem {
  id: string;
  borrower: string;
  received: number;
  outstanding: number;
  status: string;
  tone: "success" | "warning" | "danger" | "info" | "primary";
}

function ReturnsPage() {
  const [returnsData, setReturnsData] =
    useState<ReturnsData | null>(null);

  const [portfolio, setPortfolio] =
    useState<PortfolioItem[]>([]);

  const [loading, setLoading] = useState(true);

  // ============================
  // GET RETURNS
  // ============================
  const getReturns = async () => {
    try {
      const response = await Lender.getReturns();

      console.log(
        "Returns response ====>",
        response
      );

      if (response?.status === true) {
        setReturnsData(response.data ?? null);
      } else {
        setReturnsData(null);
      }
    } catch (error) {
      console.log(
        "Get returns error ====>",
        error
      );

      setReturnsData(null);
    }
  };

  // ============================
  // GET PORTFOLIO
  // ============================
  const getPortfolio = async () => {
    try {
      const response =
        await Lender.getPortfolio();

      console.log(
        "Portfolio response ====>",
        response
      );

      if (response?.status === true) {
        /*
         * Portfolio API now returns:
         *
         * data: {
         *   summary: {...},
         *   portfolio: [...]
         * }
         */

        setPortfolio(
          response.data?.portfolio ?? []
        );
      } else {
        setPortfolio([]);
      }
    } catch (error) {
      console.log(
        "Get portfolio error ====>",
        error
      );

      setPortfolio([]);
    }
  };

  // ============================
  // LOAD DATA
  // ============================
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        await Promise.all([
          getReturns(),
          getPortfolio(),
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // ============================
  // LOADING
  // ============================
  if (loading) {
    return <Loading rows={4} />;
  }

  // ============================
  // EMPTY STATE
  // ============================
  if (!returnsData) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Unable to load returns.
      </div>
    );
  }

  const {
    summary,
    monthlyInflow,
    maxMonthlyInflow,
  } = returnsData;

  // ============================
  // UI
  // ============================
  return (
    <div>
      <PageHeader
        title="Returns"
        subtitle="Month-wise principal and interest credited to your settlement account."
      />

      {/* ============================
          STATISTICS
      ============================ */}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Principal repaid"
          value={currency(
            summary.principalRepaid
          )}
          tone="primary"
        />

        <Stat
          label="Interest earned"
          value={currency(
            summary.interestEarned
          )}
          tone="success"
        />

        <Stat
          label="Total received"
          value={currency(
            summary.totalReceived
          )}
          tone="info"
        />
      </div>

      {/* ============================
          MONTHLY INFLOW / PORTFOLIO
      ============================ */}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">

        {/* Monthly Inflow */}

        <Card>
          <p className="text-sm font-semibold text-foreground">
            Monthly inflow
          </p>

          {monthlyInflow.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No return records available.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {monthlyInflow.map((item) => {
                const percentage =
                  maxMonthlyInflow > 0
                    ? (item.total /
                        maxMonthlyInflow) *
                      100
                    : 0;

                return (
                  <li key={item.id}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        {item.period}
                      </span>

                      <span className="font-medium text-foreground">
                        {currency(item.total)}
                      </span>
                    </div>

                    <Meter
                      value={percentage}
                      tone="success"
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Portfolio */}

        <Card>
          <p className="text-sm font-semibold text-foreground">
            Repayment status by position
          </p>

          {portfolio.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No portfolio records available.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {portfolio.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {item.borrower}
                    </p>

                    <Pill tone={item.tone}>
                      {item.status}
                    </Pill>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Received{" "}
                    {currency(item.received)}
                    {" · "}
                    outstanding{" "}
                    {currency(item.outstanding)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* ============================
          STATEMENT
      ============================ */}

      <h2 className="mb-3 mt-8 text-sm font-semibold text-foreground">
        Statement
      </h2>

      <DataTable
        head={[
          "Period",
          "Principal",
          "Interest",
          "Total",
          "Status",
        ]}
      >
        {monthlyInflow.length > 0 ? (
          monthlyInflow.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-3 font-medium text-foreground">
                {item.period}
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(item.principal)}
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(item.interest)}
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(item.total)}
              </td>

              <td className="px-4 py-3">
                <Pill tone={item.tone}>
                  Credited
                </Pill>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td
              colSpan={5}
              className="px-4 py-8 text-center text-sm text-muted-foreground"
            >
              No return records available.
            </td>
          </tr>
        )}
      </DataTable>
    </div>
  );
}

function Returns() {
  useEffect(() => {
    document.title =
      "Returns & repayments — Kreditly";
  }, []);

  return (
    <ProfileProgress feature="Returns and repayments">
      <ReturnsPage />
    </ProfileProgress>
  );
}

export default Returns;