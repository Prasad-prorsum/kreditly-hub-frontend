import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
 
import {
  ArrowRight,
  BadgeIndianRupee,
  CalendarClock,
  Gauge,
  Wallet,
  Sparkles,
  Inbox,
  TrendingUp,
} from "lucide-react";
 
import {
  Card,
  DataTable,
  Loading,
  Meter,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";
 
import { Button } from "@/components/ui/button";
 
import { useSession } from "@/Store/session";
 
import { StepIndicator } from "../Profile/ProfileBanner";
 
import { currency } from "@/StaticData/static-data";
 
import {
  Borrower,
  Profile,
  Repayment,
  Applications,
} from "@/AxiosService/Apiservice";
 
/* ------------------------------------------------------------------ */
/* Profile steps                                                       */
/* ------------------------------------------------------------------ */
 
const profileSteps = [
  { label: "Basic Info" },
  { label: "KYC" },
  { label: "Bank Details" },
  { label: "Financial" },
  { label: "Documents" },
];
 
function getCurrentProfileStep(completion: any): number {
  if (!completion) return 0;
  if (completion.basicInfo?.status?.toLowerCase() !== "completed") return 0;
  if (completion.kyc?.status?.toLowerCase() !== "completed") return 1;
  if (completion.bankDetails?.status?.toLowerCase() !== "completed") return 2;
  if (completion.financial?.status?.toLowerCase() !== "completed") return 3;
  if (completion.documents?.status?.toLowerCase() !== "completed") return 4;
  return 4;
}
 
/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
 
function extractArray(response: any): any[] {
  if (!response) return [];
  if (Array.isArray(response)) return response;
 
  const candidates = [
    response,
    response?.data,
    response?.data?.data,
    response?.data?.content,
    response?.data?.items,
    response?.data?.records,
    response?.data?.results,
    response?.content,
    response?.items,
    response?.records,
    response?.results,
  ];
 
  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  return [];
}
 
function flattenOffers(response: any): {
  offers: any[];
  bestOffer: any | null;
} {
  const groups = extractArray(response);
 
  if (groups.length === 0) return { offers: [], bestOffer: null };
 
  const looksFlat = groups.every(
    (g: any) => g && g.id && !Array.isArray(g.offers)
  );
  if (looksFlat) {
    const sorted = [...groups].sort(
      (a, b) => Number(b.matchScore ?? 0) - Number(a.matchScore ?? 0)
    );
    return { offers: sorted, bestOffer: sorted[0] ?? null };
  }
 
  const offers: any[] = [];
  let bestOffer: any | null = null;
 
  groups.forEach((group: any) => {
    if (Array.isArray(group?.offers)) {
      group.offers.forEach((o: any) =>
        offers.push({ ...o, applicationReference: group.reference })
      );
    }
    if (!bestOffer && group?.bestOffer) bestOffer = group.bestOffer;
  });
 
  const seen = new Set<string>();
  const unique = offers.filter((o: any) => {
    if (!o?.id) return true;
    if (seen.has(o.id)) return false;
    seen.add(o.id);
    return true;
  });
 
  return { offers: unique, bestOffer };
}
 
function statusTone(status?: string): any {
  const s = String(status ?? "").toLowerCase();
  if (s === "pending") return "warning";
  if (s === "signed" || s === "accepted" || s === "approved") return "success";
  if (s === "rejected" || s === "declined" || s === "expired") return "danger";
  if (s === "upcoming") return "warning";
  if (s === "paid") return "success";
  if (s === "active") return "primary";
  return "info";
}
 
/* ------------------------------------------------------------------ */
/* Empty states                                                        */
/* ------------------------------------------------------------------ */
 
function OffersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <Sparkles className="h-6 w-6 text-primary" />
      </div>
      <p className="text-base font-semibold text-foreground">No offers yet</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Complete your profile and submit a loan application. Lenders will review
        your application and send personalised offers here.
      </p>
      <Button asChild className="mt-5" size="sm">
        <Link to="/app/apply">
          Apply for a loan
          <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </Link>
      </Button>
    </div>
  );
}
 
function ActiveLoansEmptyState() {
  return (
    <Card className="p-6">
      <div className="flex flex-col items-center justify-center py-4 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Inbox className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-foreground">
          You don't have any active loans
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Once a loan offer is signed, it will appear here.
        </p>
      </div>
    </Card>
  );
}
 
/* ------------------------------------------------------------------ */
/* Best offer card (compare offers, rich)                              */
/* ------------------------------------------------------------------ */
 
function BestOfferCard({ offer }: { offer: any }) {
  if (!offer) return null;
 
  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5">
      <div className="absolute right-4 top-4">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
          <Sparkles className="h-3 w-3" />
          Best match
        </span>
      </div>
 
      <p className="text-xs font-medium uppercase tracking-wide text-primary">
        Recommended offer
      </p>
      <p className="mt-1 text-lg font-semibold text-foreground">
        {offer.lender ?? "Lender"}
      </p>
 
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Rate
          </p>
          <p className="text-sm font-semibold text-foreground">
            {offer.rate ?? "-"}%
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Amount
          </p>
          <p className="text-sm font-semibold text-foreground">
            {offer.amount ? currency(Number(offer.amount)) : "-"}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Tenure
          </p>
          <p className="text-sm font-semibold text-foreground">
            {offer.tenure ?? "-"} mo
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            EMI
          </p>
          <p className="text-sm font-semibold text-foreground">
            {offer.emi ? currency(Number(offer.emi)) : "-"}
          </p>
        </div>
      </div>
 
      {(offer.processingFee != null || offer.totalPayable != null) && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {offer.processingFee != null && (
            <span>
              Processing fee:{" "}
              <span className="font-medium text-foreground">
                {currency(Number(offer.processingFee))}
              </span>
            </span>
          )}
          {offer.totalPayable != null && (
            <span>
              Total payable:{" "}
              <span className="font-medium text-foreground">
                {currency(Number(offer.totalPayable))}
              </span>
            </span>
          )}
        </div>
      )}
 
      {offer.reason && (
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {offer.reason}
        </p>
      )}
 
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {offer.matchScore != null && (
          <Pill tone="success">Match {offer.matchScore}%</Pill>
        )}
        {offer.grade && <Pill tone="info">Grade {offer.grade}</Pill>}
        {offer.riskLevel && <Pill tone="warning">{offer.riskLevel} risk</Pill>}
        {offer.creditScore != null && (
          <Pill tone="neutral">Score {offer.creditScore}</Pill>
        )}
        {offer.expiresIn && <Pill tone="danger">{offer.expiresIn}</Pill>}
      </div>
 
      <div className="mt-5">
        <Button asChild size="sm">
          <Link to="/app/offers">
            View offer details
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
 
/* ------------------------------------------------------------------ */
/* Compact offer row (both shapes)                                     */
/* ------------------------------------------------------------------ */
 
function OfferRow({ offer }: { offer: any }) {
  return (
    <li className="rounded-xl border border-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">{offer.lender ?? "Lender"}</p>
        <div className="flex items-center gap-2">
          {offer.matchScore != null && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              {offer.matchScore}%
            </span>
          )}
          <Pill tone={statusTone(offer.status)}>{offer.rate ?? "-"}%</Pill>
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {offer.amount ? currency(Number(offer.amount)) : ""}
        {" · "}
        {offer.tenure ?? "-"} months
        {offer.emi ? ` · EMI ${currency(Number(offer.emi))}` : ""}
      </p>
      {(offer.processingFee != null || offer.totalPayable != null) && (
        <p className="mt-1 text-[11px] text-muted-foreground">
          {offer.processingFee != null && (
            <>Fee {currency(Number(offer.processingFee))}</>
          )}
          {offer.processingFee != null && offer.totalPayable != null && " · "}
          {offer.totalPayable != null && (
            <>Total {currency(Number(offer.totalPayable))}</>
          )}
        </p>
      )}
      {offer.status && (
        <p className="mt-1 text-[11px] text-muted-foreground">
          Status: {offer.status}
        </p>
      )}
    </li>
  );
}
 
/* ------------------------------------------------------------------ */
/* Borrower dashboard                                                  */
/* ------------------------------------------------------------------ */
 
export function BorrowerDashboard() {
  const { session } = useSession();
 
  const role = session?.activeRole;
  const userId = session?.userId || "";
 
  const [dashboard, setDashboard] = useState<any>(null);
  const [creditRisk, setCreditRisk] = useState<any>(null);
  const [completion, setCompletion] = useState<any>(null);
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
 
  /* Two separate offers states */
  const [compareOffers, setCompareOffers] = useState<any[]>([]);
  const [compareBestOffer, setCompareBestOffer] = useState<any | null>(null);
  const [loanOffers, setLoanOffers] = useState<any[]>([]);
 
  const [repayments, setRepayments] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
 
  useEffect(() => {
    if (!userId) return;
 
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);
 
        /* ---- Dashboard ---- */
        try {
          const res = await Borrower.getDashboard(userId);
          if (res?.status && res?.data) setDashboard(res.data);
        } catch (e) {
          console.error("[dash] Dashboard API error:", e);
        }
 
        /* ---- Credit risk ---- */
        try {
          const res = await Borrower.getCreditRisk(userId);
          setCreditRisk(res?.status && res?.data ? res.data : null);
        } catch (e) {
          console.error("[dash] Credit risk API error:", e);
          setCreditRisk(null);
        }
 
        /* ---- Profile completion ---- */
        try {
          const res = await Profile.getProfileCompletion(userId);
          if (res?.status && res?.data) setCompletion(res.data);
        } catch (e) {
          console.error("[dash] Profile completion API error:", e);
        }
 
        /* ---- Active loans ---- */
        let loansArr: any[] = [];
        try {
          const res = await Borrower.getActiveLoans({
            userId,
            page: 0,
            size: 10,
            sortBy: "outstanding",
            sortDirection: "DESC",
          });
          loansArr = extractArray(res);
          setActiveLoans(loansArr);
        } catch (e) {
          console.error("[dash] Active loans API error:", e);
          setActiveLoans([]);
        }
 
        /* ---- Compare offers (rich, /apply/offers) ---- */
        try {
          const res = await Borrower.getCompareOffers(userId);
          const { offers, bestOffer } = flattenOffers(res);
          setCompareOffers(offers);
          setCompareBestOffer(bestOffer);
        } catch (e) {
          console.error("[dash] Compare offers API error:", e);
          setCompareOffers([]);
          setCompareBestOffer(null);
        }
 
        /* ---- Loan / application offers (/loans/offers) ---- */
        try {
          const res = await Borrower.getLoanOffers(userId);
          const { offers } = flattenOffers(res);
          setLoanOffers(offers);
        } catch (e) {
          console.error("[dash] Loan offers API error:", e);
          setLoanOffers([]);
        }
 
        /* ---- Repayments ---- */
        let repsArr: any[] = [];
        try {
          const res = await Repayment.getRepayments(userId);
          repsArr = extractArray(res);
          setRepayments(repsArr);
        } catch (e) {
          console.error("[dash] Repayments API error:", e);
          setRepayments([]);
        }
 
        /* ---- Applications (paginated object form) ---- */
        try {
          const res = await Applications.getApplications({
            userId,
            page: 0,
            size: 3,
          });
          setApplications(extractArray(res));
        } catch (e) {
          console.error("[dash] Applications API error:", e);
          setApplications([]);
        }
 
        /* ---- Derive summary if backend omits ---- */
        setDashboard((prev: any) => {
          const derivedActiveLoans = loansArr.length;
          const derivedOutstanding = loansArr.reduce(
            (sum, l) =>
              sum + Number(l.outstanding ?? l.outstandingAmount ?? 0),
            0
          );
          const upcoming = repsArr
            .filter((r) => String(r.status).toLowerCase() === "upcoming")
            .sort((a, b) => (a.due > b.due ? 1 : -1));
          const derivedNextEmi = Number(upcoming[0]?.amount ?? 0);
          const derivedNextEmiDate = upcoming[0]?.due ?? "-";
 
          return {
            pendingActions: [],
            ...prev,
            activeLoans: prev?.activeLoans ?? derivedActiveLoans,
            outstanding: prev?.outstanding ?? derivedOutstanding,
            nextEmi: prev?.nextEmi ?? derivedNextEmi,
            nextEmiDate: prev?.nextEmiDate ?? derivedNextEmiDate,
          };
        });
      } catch (err: any) {
        console.error("[dash] Borrower dashboard error:", err);
        setError(err?.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
 
    loadDashboard();
  }, [userId]);
 
  /* ---- Loading / error ---- */
  if (loading) return <Loading rows={6} />;
 
  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6">
          <p className="text-sm text-red-600">{error}</p>
        </Card>
      </div>
    );
  }
 
  /* ---- Summary ---- */
  const profilePercentage = completion?.percentage ?? 0;
  const profileIsComplete = profilePercentage === 100;
  const currentStep = getCurrentProfileStep(completion);
 
  const summary = dashboard;
  const activeLoanCount = Number(summary?.activeLoans ?? 0);
  const outstanding = Number(summary?.outstanding ?? 0);
  const nextEmi = Number(summary?.nextEmi ?? 0);
  const nextEmiDate = summary?.nextEmiDate ?? "-";
  const creditScore = creditRisk?.score ?? "-";
  const pendingActions = dashboard?.pendingActions ?? [];
 
  /* ---- Derived ---- */
  const hasCompareOffers = compareOffers.length > 0;
  const otherCompareOffers = compareOffers.filter(
    (o) => o.id !== compareBestOffer?.id
  );
  const hasLoanOffers = loanOffers.length > 0;
 
  /* ---- Render ---- */
  return (
    <div>
      {/* Header */}
      <PageHeader
        title="Borrower dashboard"
        subtitle="Application status, active loans, repayments and lender offers in one view."
        action={
          <Button asChild>
            <Link to="/app/apply">Apply for loan</Link>
          </Button>
        }
      />
 
      {/* Profile completion */}
      {!profileIsComplete && (
        <Card className="mb-6 p-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-semibold text-foreground">
                  Complete your {role} profile
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {profilePercentage}% complete · Complete all steps to unlock{" "}
                  {role === "borrower" ? "loan applications" : "lending"}.
                </p>
              </div>
              <Button asChild size="sm" className="h-9 shrink-0 px-4">
                <Link to="/app/profile">Complete profile</Link>
              </Button>
            </div>
 
            <StepIndicator
              sections={profileSteps}
              currentStep={currentStep}
              totalSteps={profileSteps.length}
              showCard={false}
            />
          </div>
        </Card>
      )}
 
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Active loans"
          value={String(activeLoanCount)}
          tone="primary"
          icon={<Wallet className="h-4 w-4" />}
        />
        <Stat
          label="Outstanding"
          value={currency(outstanding)}
          tone="info"
          icon={<BadgeIndianRupee className="h-4 w-4" />}
        />
        <Stat
          label="Next EMI"
          value={currency(nextEmi)}
          hint={nextEmiDate}
          tone="warning"
          icon={<CalendarClock className="h-4 w-4" />}
        />
        <Stat
          label="Credit score"
          value={String(creditScore)}
          tone="success"
          icon={<Gauge className="h-4 w-4" />}
        />
      </div>
 
      {/* Pending actions */}
      {pendingActions.length > 0 && (
        <div className="mt-6">
          <Card>
            <p className="text-sm font-semibold text-foreground">
              Pending actions
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Documents and actions that require your attention
            </p>
            <ul className="mt-4 space-y-3">
              {pendingActions.slice(0, 3).map((action: any) => (
                <li
                  key={action.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <p className="text-sm font-medium text-foreground">
                    {action.label ?? "Action required"}
                  </p>
                  <Pill tone={action.tone ?? "warning"}>Pending</Pill>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
 
      {/* Applications + Repayments */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Applications */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Loan applications
              </p>
              <p className="text-xs text-muted-foreground">
                Your recent loan applications
              </p>
            </div>
            <Link
              to="/app/applications"
              className="text-xs font-medium text-primary"
            >
              View all
            </Link>
          </div>
 
          <ul className="mt-4 space-y-3">
            {applications.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No loan applications found.
              </li>
            ) : (
              applications.slice(0, 3).map((application: any) => (
                <li
                  key={application.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {application.id ?? "Application"}
                    </p>
                    <Pill
                      tone={application.tone ?? statusTone(application.status)}
                    >
                      {application.status ?? "Pending"}
                    </Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {application.amount
                      ? currency(Number(application.amount))
                      : "Loan application"}
                    {application.purpose ? ` · ${application.purpose}` : ""}
                    {application.tenure ? ` · ${application.tenure} mo` : ""}
                  </p>
                </li>
              ))
            )}
          </ul>
        </Card>
 
        {/* Repayments */}
        <Card>
          <p className="text-sm font-semibold text-foreground">
            Repayment summary
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Recent EMI and repayment activity
          </p>
          <ul className="mt-4 space-y-3">
            {repayments.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No repayment records found.
              </li>
            ) : (
              repayments.slice(0, 3).map((repayment: any) => (
                <li
                  key={repayment.id}
                  className="flex items-center justify-between rounded-xl border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {repayment.loan ?? repayment.loanId ?? "Loan"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {repayment.due ?? "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">
                      {currency(Number(repayment.amount ?? 0))}
                    </p>
                    {repayment.status && (
                      <Pill tone={statusTone(repayment.status)}>
                        {repayment.status}
                      </Pill>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>
 
      {/* ================= OFFERS ================= */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Recommended (compare offers) */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">
              Recommended loan offers
            </p>
            {hasCompareOffers && (
              <Link
                to="/app/offers"
                className="text-xs font-medium text-primary"
              >
                Compare offers
              </Link>
            )}
          </div>
 
          {!hasCompareOffers ? (
            <OffersEmptyState />
          ) : (
            <div className="mt-4 space-y-4">
              {compareBestOffer && <BestOfferCard offer={compareBestOffer} />}
 
              {otherCompareOffers.length > 0 && (
                <ul className="space-y-3">
                  {otherCompareOffers.slice(0, 3).map((offer: any) => (
                    <OfferRow key={offer.id} offer={offer} />
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>
 
        {/* Lender offers (loan/application offers) */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">
              Lender offers
            </p>
            {hasLoanOffers && (
              <Link
                to="/app/offers"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary"
              >
                View all
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
 
          {!hasLoanOffers ? (
            <OffersEmptyState />
          ) : (
            <ul className="mt-4 space-y-3">
              {loanOffers.slice(0, 3).map((offer: any) => (
                <OfferRow key={offer.id} offer={offer} />
              ))}
            </ul>
          )}
        </Card>
      </div>
 
      {/* Active loans */}
      <div className="mt-6">
        <p className="mb-3 text-sm font-semibold text-foreground">
          Active loans
        </p>
 
        {activeLoans.length === 0 ? (
          <ActiveLoansEmptyState />
        ) : (
          <DataTable
            head={[
              "Loan",
              "Lender",
              "Outstanding",
              "EMI",
              "Next due",
              "Progress",
            ]}
          >
            {activeLoans.map((loan: any) => {
              const paid = Number(
                loan.paid ?? loan.paidEmis ?? loan.paidEmiCount ?? 0
              );
              const total = Number(
                loan.total ?? loan.totalEmis ?? loan.tenure ?? 0
              );
              const progress = total > 0 ? (paid / total) * 100 : 0;
 
              return (
                <tr key={loan.id ?? loan.loanId ?? loan.loanNumber}>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {loan.id ?? loan.loanNumber ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {loan.lender ?? loan.lenderName ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {currency(
                      Number(loan.outstanding ?? loan.outstandingAmount ?? 0)
                    )}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {currency(Number(loan.emi ?? loan.monthlyEmi ?? 0))}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {loan.nextDue ?? loan.nextEmiDate ?? "-"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="w-32">
                      <Meter value={progress} />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {paid}/{total} EMIs
                    </span>
                  </td>
                </tr>
              );
            })}
          </DataTable>
        )}
      </div>
    </div>
  );
}
 
export default BorrowerDashboard;
 