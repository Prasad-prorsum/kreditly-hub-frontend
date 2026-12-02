import { useEffect, useState } from "react";

import { Lender } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  DataTable,
  Loading,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";

import { ProfileProgress } from "../Profile/ProfileProgress";

interface PortfolioItem {
  id: string;
  borrower: string;
  invested: number;
  outstanding: number;
  rate: number;
  received: number;
  status: string;
  tone: "success" | "warning" | "danger" | "info" | "primary";
}

interface PortfolioSummary {
  totalInvested: number;
  outstanding: number;
  received: number;
  activePositions: number;
}

function PortfolioPage() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  const getPortfolio = async () => {
    try {
      setLoading(true);

      const response = await Lender.getPortfolio();

      console.log("Portfolio API response ====>", response);

      if (response?.status === true) {
        setSummary(response.data?.summary ?? null);
        setPortfolio(response.data?.portfolio ?? []);
      } else {
        setSummary(null);
        setPortfolio([]);

        console.error(
          response?.message || "Failed to fetch portfolio"
        );
      }
    } catch (error) {
      console.error("Portfolio API error ====>", error);

      setSummary(null);
      setPortfolio([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPortfolio();
  }, []);

  if (loading) {
    return <Loading rows={4} />;
  }

  if (!summary) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Unable to load portfolio.
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="My portfolio"
        subtitle="Every loan you have funded, with live outstanding and repayment status."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total invested"
          value={currency(summary.totalInvested)}
          tone="primary"
        />

        <Stat
          label="Outstanding"
          value={currency(summary.outstanding)}
          tone="info"
        />

        <Stat
          label="Received"
          value={currency(summary.received)}
          tone="success"
        />

        <Stat
          label="Active positions"
          value={String(summary.activePositions)}
          tone="warning"
        />
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold text-foreground">
        Active loans funded
      </h2>

      <DataTable
        head={[
          "Investment",
          "Borrower",
          "Invested",
          "Outstanding",
          "Rate",
          "Received",
          "Status",
        ]}
      >
        {portfolio.length > 0 ? (
          portfolio.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-medium text-foreground">
                {p.id}
              </td>

              <td className="px-4 py-3 text-muted-foreground">
                {p.borrower}
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(p.invested)}
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(p.outstanding)}
              </td>

              <td className="px-4 py-3 text-muted-foreground">
                {p.rate}%
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(p.received)}
              </td>

              <td className="px-4 py-3">
                <Pill tone={p.tone}>{p.status}</Pill>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td
              colSpan={7}
              className="px-4 py-8 text-center text-sm text-muted-foreground"
            >
              No portfolio investments found.
            </td>
          </tr>
        )}
      </DataTable>
    </div>
  );
}

function Portfolio() {
  useEffect(() => {
    document.title = "My portfolio — Kreditly";
  }, []);

  return (
    <ProfileProgress feature="Your lending portfolio">
      <PortfolioPage />
    </ProfileProgress>
  );
}

export default Portfolio;