import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  BadgeIndianRupee,
  CircleDollarSign,
  PieChart,
  TrendingUp,
  Wallet,
} from "lucide-react";

import {
  Card,
  Loading,
  Meter,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";

import {
  Lender,
  Profile,
} from "@/AxiosService/Apiservice";
import { StepIndicator } from "../Profile/ProfileBanner";
import { currency } from "@/StaticData/static-data";

import { useSession } from "@/Store/session";


/*
|--------------------------------------------------------------------------
| Profile Steps
|--------------------------------------------------------------------------
*/

const profileSteps = [
  { label: "Basic Info" },
  { label: "KYC" },
  { label: "Bank Details" },
  { label: "Financial" },
  { label: "Documents" },
];


/*
|--------------------------------------------------------------------------
| Get Current Profile Step
|--------------------------------------------------------------------------
*/

function getCurrentProfileStep(completion: any): number {
  if (!completion) {
    return 0;
  }

  if (
    completion.basicInfo?.status?.toLowerCase() !==
    "completed"
  ) {
    return 0;
  }

  if (
    completion.kyc?.status?.toLowerCase() !==
    "completed"
  ) {
    return 1;
  }

  if (
    completion.bankDetails?.status?.toLowerCase() !==
    "completed"
  ) {
    return 2;
  }

  if (
    completion.financial?.status?.toLowerCase() !==
    "completed"
  ) {
    return 3;
  }

  if (
    completion.documents?.status?.toLowerCase() !==
    "completed"
  ) {
    return 4;
  }

  return 4;
}


/*
|--------------------------------------------------------------------------
| Lender Dashboard
|--------------------------------------------------------------------------
*/

export function LenderDashboard() {
  const { session } = useSession();

  const role = session?.activeRole;
  const userId = session?.userId || "";


  /*
  |--------------------------------------------------------------------------
  | State
  |--------------------------------------------------------------------------
  */

  const [dashboard, setDashboard] =
    useState<any>(null);

  const [matched, setMatched] =
    useState<any[]>([]);

  const [portfolio, setPortfolio] =
    useState<any[]>([]);

  const [completion, setCompletion] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);


  /*
  |--------------------------------------------------------------------------
  | Load Dashboard Data
  |--------------------------------------------------------------------------
  */

  useEffect(() => {

    const loadDashboard = async () => {

      try {

        setLoading(true);
        setError(null);


        /*
        |--------------------------------------------------------------------------
        | Lender Analytics
        |--------------------------------------------------------------------------
        */

        const dashboardResponse =
          await Lender.getAnalytics();

        if (
          dashboardResponse?.status &&
          dashboardResponse?.data
        ) {
          setDashboard(
            dashboardResponse.data
          );
        }


        /*
        |--------------------------------------------------------------------------
        | Matched Borrowers
        |--------------------------------------------------------------------------
        */

        const matchedResponse =
          await Lender.getMatchedBorrowers();

        if (
          matchedResponse?.status &&
          Array.isArray(
            matchedResponse?.data
          )
        ) {
          setMatched(
            matchedResponse.data
          );
        }


        /*
        |--------------------------------------------------------------------------
        | Portfolio
        |--------------------------------------------------------------------------
        */

        const portfolioResponse =
          await Lender.getPortfolio();

        if (
          portfolioResponse?.status &&
          Array.isArray(
            portfolioResponse?.data?.portfolio
          )
        ) {
          setPortfolio(
            portfolioResponse.data.portfolio
          );
        }


        /*
        |--------------------------------------------------------------------------
        | Profile Completion
        |--------------------------------------------------------------------------
        */

        if (userId) {

          const profileResponse =
            await Profile.getProfileCompletion(
              userId
            );

          if (
            profileResponse?.status &&
            profileResponse?.data
          ) {
            setCompletion(
              profileResponse.data
            );
          }

        }

      } catch (err) {

        console.error(
          "Lender dashboard error:",
          err
        );

        setError(
          "Unable to load dashboard data."
        );

      } finally {

        setLoading(false);

      }

    };


    loadDashboard();

  }, [userId]);


  /*
  |--------------------------------------------------------------------------
  | Loading
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return <Loading rows={6} />;
  }


  /*
  |--------------------------------------------------------------------------
  | Error
  |--------------------------------------------------------------------------
  */

  if (error) {

    return (
      <div className="p-6">

        <Card className="p-6">

          <p className="text-sm text-red-600">
            {error}
          </p>

        </Card>

      </div>
    );

  }


  /*
  |--------------------------------------------------------------------------
  | Dashboard Data
  |--------------------------------------------------------------------------
  */

  const summary =
    dashboard?.summary;


  /*
  |--------------------------------------------------------------------------
  | Profile Completion
  |--------------------------------------------------------------------------
  */

  const profilePercentage =
    completion?.percentage ?? 0;

  const profileIsComplete =
    profilePercentage === 100;

  const currentStep =
    getCurrentProfileStep(
      completion
    );


  /*
  |--------------------------------------------------------------------------
  | Dashboard
  |--------------------------------------------------------------------------
  */

  return (
    <div>
      {/* ---------------------------------------------------------------- */}
      {/* Page Header                                                       */}
      {/* ---------------------------------------------------------------- */}

      <PageHeader
        title="Lender dashboard"
        subtitle="Deployment, expected returns, portfolio performance and risk distribution."
        action={
          <Button asChild>
            <Link to="/app/opportunities">Browse opportunities</Link>
          </Button>
        }
      />

      {/* ---------------------------------------------------------------- */}
      {/* Profile Completion                                               */}
      {/* ---------------------------------------------------------------- */}

      {!profileIsComplete && (
        <Card className="mb-6 p-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-semibold text-foreground">
                  Complete your lender profile
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {profilePercentage}% complete · Complete all steps to unlock
                  lending opportunities.
                </p>
              </div>

              <Button asChild size="sm" className="h-9 shrink-0 px-4">
                <Link to="/app/profile">Complete profile</Link>
              </Button>
            </div>

            {/* Profile Step Indicator */}

            <StepIndicator
              sections={profileSteps}
              currentStep={currentStep}
              totalSteps={profileSteps.length}
            />
          </div>
        </Card>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Dashboard Statistics                                             */}
      {/* ---------------------------------------------------------------- */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total amount lent"
          value={currency(summary?.totalLent ?? 0)}
          tone="primary"
          icon={<BadgeIndianRupee className="h-4 w-4" />}
        />

        <Stat
          label="Expected returns"
          value={currency(summary?.expectedReturns ?? 0)}
          tone="success"
          icon={<TrendingUp className="h-4 w-4" />}
        />

        <Stat
          label="Active loans"
          value={String(summary?.activeLoans ?? 0)}
          tone="info"
          icon={<Wallet className="h-4 w-4" />}
        />

        <Stat
          label="Average yield"
          value={`${summary?.avgYield ?? 0}%`}
          tone="warning"
          icon={<CircleDollarSign className="h-4 w-4" />}
        />
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Portfolio Performance + Risk Distribution                        */}
      {/* ---------------------------------------------------------------- */}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Portfolio Performance */}

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">
              Portfolio performance
            </p>

            <Pill tone="primary">₹ Cr deployed vs returns</Pill>
          </div>

          <div className="mt-6 flex items-end gap-3 sm:gap-6">
            {(dashboard?.portfolioPerformance ?? []).map((month: any) => (
              <div
                key={month.month}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <div className="flex h-40 w-full items-end justify-center gap-1">
                  <div
                    className="w-1/3 rounded-t bg-primary"
                    style={{
                      height: `${(month.deployed / 5) * 100}%`,
                    }}
                  />

                  <div
                    className="w-1/3 rounded-t bg-success"
                    style={{
                      height: `${Math.max(4, (month.returns / 5) * 100)}%`,
                    }}
                  />
                </div>

                <span className="text-xs text-muted-foreground">
                  {month.month}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Risk Distribution */}

        <Card>
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />

            <p className="text-sm font-semibold text-foreground">
              Risk distribution
            </p>
          </div>

          <ul className="mt-4 space-y-4">
            {(dashboard?.riskDistribution ?? []).map((risk: any) => (
              <li key={risk.band}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{risk.band}</span>

                  <span className="font-medium text-foreground">
                    {risk.share}%
                  </span>
                </div>

                <Meter value={risk.share} tone={risk.tone} />
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-xl border border-border p-3">
            <p className="text-xs text-muted-foreground">
              Lending capacity used
            </p>

            <div className="mt-2">
              <Meter value={summary?.capacityUsed ?? 0} tone="info" />
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              {currency(summary?.totalLent ?? 0)} of{" "}
              {currency(summary?.lendingCapacity ?? 0)}
            </p>
          </div>
        </Card>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Matched Borrowers + Portfolio                                    */}
      {/* ---------------------------------------------------------------- */}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Matched Borrowers */}

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">
              Matched borrowers
            </p>

            <Link
              to="/app/matched"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <ul className="mt-4 space-y-3">
            {matched.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No matched borrowers available.
              </li>
            ) : (
              matched.slice(0, 3).map((borrower) => (
                <li
                  key={borrower.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {borrower.borrower}
                    </p>

                    <Pill tone={borrower.tone}>
                      {borrower.matchScore}% match
                    </Pill>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {currency(borrower.amount)} · {borrower.rate}% · grade{" "}
                    {borrower.grade}
                  </p>
                </li>
              ))
            )}
          </ul>
        </Card>

        {/* Portfolio */}

        <Card>
          <p className="text-sm font-semibold text-foreground">
            Repayment summary
          </p>

          <ul className="mt-4 space-y-3">
            {portfolio.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No portfolio records available.
              </li>
            ) : (
              portfolio.slice(0, 3).map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {item.borrower}
                    </p>

                    <Pill tone={item.tone}>{item.status}</Pill>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Invested {currency(item.invested)} · received{" "}
                    {currency(item.received)} · outstanding{" "}
                    {currency(item.outstanding)}
                  </p>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}