import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";

import { Lender } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";

import {
  Card,
  EmptyState,
  Loading,
  Meter,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  tone: "success" | "warning" | "danger" | "info" | "primary";
}

interface Eligibility {
  capacity: number;
  deployed: number;
  available: number;
}

function BorrowerDetailPage() {
  const { id } = useParams();

  const [data, setData] = useState<Opportunity | null>(null);
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);

  const [loading, setLoading] = useState(true);
  const [eligibilityLoading, setEligibilityLoading] = useState(true);

  const [amount, setAmount] = useState("100000");
  const [funded, setFunded] = useState(false);
  const [busy, setBusy] = useState(false);

  // Get opportunity details
  const getOpportunity = async () => {
    try {
      setLoading(true);

      const response = await Lender.getOpportunity(id || "");

      if (response?.status === true && response.data) {
        setData(response.data);
      } else {
        setData(null);
      }
    } catch (error) {
      console.log("Opportunity details error ====>", error);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // Get lender eligibility
  const getLendingEligibility = async () => {
    try {
      setEligibilityLoading(true);

      const response = await Lender.getLendingEligibility();

      if (response?.status === true && response.data) {
        setEligibility(response.data);
      } else {
        setEligibility(null);
      }
    } catch (error) {
      console.log("Lending eligibility error ====>", error);
      setEligibility(null);
    } finally {
      setEligibilityLoading(false);
    }
  };

  useEffect(() => {
    getOpportunity();
    getLendingEligibility();
  }, [id]);

  if (loading) {
    return <Loading rows={3} />;
  }

  if (!data) {
    return (
      <EmptyState
        title="Opportunity not found"
        body="This listing may have been fully funded."
      />
    );
  }

  const available = eligibility
    ? eligibility.available
    : 0;

  const value = Number(amount) || 0;

  const overCapacity = value > available;

  const handleFunding = async (e: React.FormEvent) => {
    e.preventDefault();

    if (overCapacity || value <= 0) {
      return;
    }

    try {
      setBusy(true);

      const response = await Lender.fundOpportunity(
        data.id,
        value,
      );

      if (response?.status === true) {
        setFunded(true);
      }
    } catch (error) {
      console.log("Funding error ====>", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Link
        to="/app/opportunities"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to opportunities
      </Link>

      <PageHeader
        title={data.borrower}
        subtitle={`${data.id} · ${data.entity} borrower · ${data.location}`}
        action={<Pill tone={data.tone}>Grade {data.grade}</Pill>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Loan Request */}
          <Card>
            <p className="text-sm font-semibold text-foreground">
              Loan request
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Detail
                label="Amount"
                value={currency(data.amount)}
              />

              <Detail
                label="Interest"
                value={`${data.rate}%`}
              />

              <Detail
                label="Tenure"
                value={`${data.tenure} months`}
              />

              <Detail
                label="Purpose"
                value={data.purpose}
              />
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                <span>Funded so far</span>

                <span className="font-medium text-foreground">
                  {data.funded}%
                </span>
              </div>

              <Meter
                value={data.funded}
                tone={data.tone}
              />
            </div>
          </Card>

          {/* Verification & Risk */}
          <Card>
            <p className="text-sm font-semibold text-foreground">
              Verification & risk
            </p>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                "KYC verified",
                "Bank account penny-drop verified",
                "Income / financials verified",
                `Credit score ${data.score}`,
              ].map((text) => (
                <li
                  key={text}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <CheckCircle2 className="h-4 w-4 text-success" />

                  {text}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-border bg-muted/50 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

              <p className="text-xs text-muted-foreground">
                Personal identifiers stay masked until the loan
                agreement is executed, as required by platform
                privacy rules.
              </p>
            </div>
          </Card>
        </div>

        {/* Funding */}
        <Card>
          <p className="text-sm font-semibold text-foreground">
            Invest / fund
          </p>

          {eligibilityLoading ? (
            <div className="mt-4">
              <Loading rows={2} />
            </div>
          ) : (
            <>
              <p className="mt-1 text-xs text-muted-foreground">
                Available lending capacity{" "}
                {currency(available)}
              </p>

              {funded ? (
                <div className="mt-5 rounded-xl border border-success/20 bg-success-soft p-4">
                  <p className="text-sm font-semibold text-success">
                    Funding committed
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {currency(value)} committed to {data.id}.
                    It now appears in your portfolio.
                  </p>

                  <Button
                    asChild
                    size="sm"
                    className="mt-4"
                  >
                    <Link to="/app/portfolio">
                      View portfolio
                    </Link>
                  </Button>
                </div>
              ) : (
                <form
                  className="mt-4 space-y-4"
                  onSubmit={handleFunding}
                >
                  <div>
                    <Label htmlFor="amount">
                      Amount to fund (₹)
                    </Label>

                    <Input
                      id="amount"
                      inputMode="numeric"
                      value={amount}
                      onChange={(e) =>
                        setAmount(
                          e.target.value.replace(
                            /[^0-9]/g,
                            "",
                          ),
                        )
                      }
                      className="mt-1.5"
                    />

                    {overCapacity && (
                      <p className="mt-1.5 text-xs text-destructive">
                        Exceeds your available lending capacity.
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-border p-3 text-xs text-muted-foreground">
                    <Row
                      label="Expected yield"
                      value={`${data.rate}%`}
                    />

                    <Row
                      label="Tenure"
                      value={`${data.tenure} months`}
                    />

                    <Row
                      label="Expected interest"
                      value={currency(
                        Math.round(
                          (value *
                            data.rate *
                            data.tenure) /
                            1200,
                        ),
                      )}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={
                      busy ||
                      overCapacity ||
                      value <= 0
                    }
                  >
                    {busy
                      ? "Committing…"
                      : "Confirm funding"}
                  </Button>
                </form>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function Detail({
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

      <p className="mt-0.5 text-sm font-medium text-foreground">
        {value}
      </p>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between py-1">
      <span>{label}</span>

      <span className="font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

function OpportunityDetail() {
  useEffect(() => {
    document.title = "Borrower details — Kreditly";
  }, []);

  return (
    <ProfileProgress feature="Funding a borrower">
      <BorrowerDetailPage />
    </ProfileProgress>
  );
}

export default OpportunityDetail;