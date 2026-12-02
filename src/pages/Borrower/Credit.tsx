import { useCallback, useEffect, useRef, useState } from "react";
 
import { ProfileVerification } from "../Profile/ProfileVerificationPopup";
import { currency } from "@/StaticData/static-data";
 
import {
  Card,
  Loading,
  Meter,
  PageHeader,
  Pill,
  Stat,
} from "@/CoreComponents/primitives";
 
import { useSession } from "@/Store/session";
import { Borrower } from "@/AxiosService/services";
 
type CalculationStep = {
  step: string;
  how: string;
  amount?: number;
};
 
type Factor = {
  code?: string;
  label?: string;
  message?: string;
  severity?: string | null;
  action?: string | null;
  value?: number | string | null;
  tone?: string;
};
 
type ScoreBreakdownEntry = {
  factor: string;
  score: number;
  weight: number;
  description?: string;
};
 
type ApiResult = {
  ready?: boolean;
  eligible?: boolean;
  decision?: string;
  status?: string;
  score?: number;
  grade?: string;
  band?: string;
  riskLevel?: string;
  maxEligibleAmount?: number;
  maxEligible?: number;
  interestRate?: number;
  tenureMonths?: number;
  emi?: number;
  metrics?: Record<string, any>;
  calculationSteps?: CalculationStep[] | string[];
  assessment?: Record<string, any>;
  scoreBreakdown?: ScoreBreakdownEntry[] | Record<string, number>;
  factors?: Factor[];
  limitations?: string[];
  missing?: string[];
  reasons?: string[];
  utilisation?: number | null;
  borrowerType?: string;
  currency?: string;
  [key: string]: any;
};
 
// Supports both wrapped API responses and direct response bodies.
const getResponseData = (response: any): any =>
  response?.data?.data ?? response?.data ?? response;
 
// Safely format a value as currency; returns "—" for null/undefined.
const formatCurrency = (value: number | null | undefined): string =>
  value != null ? currency(value) : "—";
 
// Normalise a factor to a consistent shape.
const normaliseFactor = (factor: any): Factor =>
  typeof factor === "string" ? { label: factor, message: factor } : factor;
 
// Normalise score breakdown from either array-of-objects (new API)
// or legacy Record<string, number> shape into a uniform array.
const normaliseBreakdown = (
  raw: ScoreBreakdownEntry[] | Record<string, number> | undefined
): ScoreBreakdownEntry[] => {
  if (!raw) return [];
 
  if (Array.isArray(raw)) {
    return raw
      .filter((entry) => entry && typeof entry === "object")
      .map((entry) => ({
        factor: String(entry.factor ?? ""),
        score: Number(entry.score ?? 0),
        weight: Number(entry.weight ?? 0),
        description: entry.description,
      }))
      .filter((entry) => entry.factor.length > 0);
  }
 
  return Object.entries(raw).map(([key, value]) => ({
    factor: key
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    score: Number(value),
    weight: 0,
  }));
};
 
function CreditPage() {
  const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId;
 
  const [assessment, setAssessment] = useState<ApiResult | null>(null);
  const [eligibility, setEligibility] = useState<ApiResult | null>(null);
  const [risk, setRisk] = useState<ApiResult | null>(null);
  const [profile, setProfile] = useState<ApiResult | null>(null);
 
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
 
  // Prevent duplicate requests during repeated effect execution.
  const requestInProgress = useRef(false);
 
  const loadCreditData = useCallback(async () => {
    if (!userId) {
      setError("User ID is not available. Please log in again.");
      setIsLoading(false);
      return;
    }
 
    if (requestInProgress.current) {
      return;
    }
 
    requestInProgress.current = true;
 
    try {
      setIsLoading(true);
      setError("");
      setProcessing(false);
 
      // 1. Check existing eligibility before starting a new assessment.
      let eligibilityData: ApiResult | null = null;
 
      try {
        const eligibilityResponse =
          await Borrower.getCreditEligibility(userId);
 
        eligibilityData = getResponseData(eligibilityResponse);
        setEligibility(eligibilityData);
      } catch (err: any) {
        // If the eligibility endpoint cannot be reached, show the error.
        // Do not automatically start another assessment.
        throw err;
      }
 
      // 2. Only start an assessment if no completed result exists.
      if (eligibilityData?.ready !== true) {
        try {
          const assessmentResponse =
            await Borrower.runCreditAssessment(userId);
 
          const assessmentData = getResponseData(assessmentResponse);
          setAssessment(assessmentData);
 
          // The backend has accepted the job, but it is not finished yet.
          if (
            assessmentData?.status === "STARTED" ||
            assessmentData?.ready === false ||
            assessmentData?.status === "PROCESSING"
          ) {
            setProcessing(true);
            return;
          }
 
          // If the assessment completed synchronously, continue to fetch
          // the latest results below.
        } catch (err: any) {
          const status = err?.status ?? err?.response?.status;
          const message =
            err?.message ??
            err?.response?.data?.message ??
            "";
 
          if (
            status === 409 ||
            message.toLowerCase().includes("already running")
          ) {
            // Another request is processing this user's assessment.
            // This is an expected state, not a page error.
            setProcessing(true);
            return;
          }
 
          throw err;
        }
      }
 
      // 3. Fetch the latest results.
      const [latestEligibility, riskResponse, profileResponse] =
        await Promise.all([
          Borrower.getCreditEligibility(userId),
          Borrower.getCreditRisk(userId),
          Borrower.getCreditProfile(userId),
        ]);
 
      const latestEligibilityData = getResponseData(latestEligibility);
      const riskData = getResponseData(riskResponse);
      const profileData = getResponseData(profileResponse);
 
      setEligibility(latestEligibilityData);
      setRisk(riskData);
      setProfile(profileData);
 
      if (latestEligibilityData?.ready !== true) {
        setProcessing(true);
      } else {
        setProcessing(false);
      }
    } catch (err: any) {
      console.error("Credit assessment error:", err);
 
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load your credit assessment."
      );
    } finally {
      setIsLoading(false);
      requestInProgress.current = false;
    }
  }, [userId]);
 
  useEffect(() => {
    document.title = "Credit & eligibility — Kreditly";
    void loadCreditData();
 
    return () => {
      // Do not reset requestInProgress here; Strict Mode may rerun the effect.
    };
  }, [loadCreditData]);
 
  if (isLoading) {
    return <Loading />;
  }
 
  // Merge factors from both risk and eligibility for a single display.
  const allFactors: Factor[] = [
    ...(risk?.factors ?? []),
    ...(eligibility?.factors ?? []),
  ].map(normaliseFactor);
 
  const hasLimitations = (risk?.limitations?.length ?? 0) > 0;
  const hasFactors = allFactors.length > 0;
  const hasMissing = (eligibility?.missing?.length ?? 0) > 0;
  const hasReasons = (eligibility?.reasons?.length ?? 0) > 0;
 
  const breakdown = normaliseBreakdown(risk?.scoreBreakdown);
  const hasScoreBreakdown = breakdown.length > 0;
  const overallScore = risk?.score ?? profile?.score;
  const overallGrade = risk?.grade ?? profile?.band ?? profile?.grade;
 
  return (
    <ProfileVerification feature="Credit">
      <div className="space-y-6">
        <PageHeader
          title="Credit / eligibility"
          subtitle="Your credit assessment, repayment capacity and risk profile."
        />
 
        {error && (
          <Card className="space-y-3">
            <p className="text-sm text-destructive">{error}</p>
 
            <button
              type="button"
              onClick={() => void loadCreditData()}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Retry
            </button>
          </Card>
        )}
 
        {processing && (
          <Card>
            <p className="font-semibold">Credit assessment in progress</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Your assessment is already running or your documents are being
              processed. Please retry shortly to check the latest results.
            </p>
 
            <button
              type="button"
              onClick={() => void loadCreditData()}
              className="mt-4 rounded-md border px-4 py-2 text-sm"
            >
              Check results
            </button>
          </Card>
        )}
 
        {(profile || eligibility || risk) && (
          <>
            {/* Credit profile summary */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat
                label="Credit score"
                value={String(overallScore ?? "—")}
                hint={`Grade ${overallGrade ?? "—"}`}
                tone="success"
              />
 
              <Stat
                label="Maximum eligible"
                value={formatCurrency(
                  profile?.maxEligible ??
                    eligibility?.maxEligibleAmount ??
                    eligibility?.metrics?.eligible_amount
                )}
                tone="primary"
              />
 
              <Stat
                label="Credit utilisation"
                value={
                  risk?.utilisation != null
                    ? `${risk.utilisation}%`
                    : profile?.utilisation != null
                      ? `${profile.utilisation}%`
                      : "—"
                }
                tone="warning"
              />
 
              <Stat
                label="Risk level"
                value={risk?.riskLevel ?? "—"}
                hint={risk?.grade ? `Grade ${risk.grade}` : undefined}
                tone={risk?.riskLevel === "LOW" ? "success" : "warning"}
              />
            </div>
 
            {/* Assessment decision */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Assessment decision
                  </p>
 
                  <h2 className="mt-1 text-xl font-semibold">
                    {eligibility?.decision ??
                      assessment?.decision ??
                      "Pending"}
                  </h2>
                </div>
 
                <Pill
                  tone={
                    eligibility?.eligible
                      ? "success"
                      : eligibility?.ready
                        ? "info"
                        : "info"
                  }
                >
                  {eligibility?.eligible
                    ? "Eligible"
                    : eligibility?.ready
                      ? "Not eligible"
                      : "Pending"}
                </Pill>
              </div>
 
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Interest rate
                  </p>
                  <p className="mt-1 font-semibold">
                    {eligibility?.interestRate != null
                      ? `${eligibility.interestRate}%`
                      : eligibility?.metrics?.interest_rate != null
                        ? `${eligibility.metrics.interest_rate}%`
                        : "—"}
                  </p>
                </div>
 
                <div>
                  <p className="text-sm text-muted-foreground">Tenure</p>
                  <p className="mt-1 font-semibold">
                    {eligibility?.tenureMonths != null
                      ? `${eligibility.tenureMonths} months`
                      : eligibility?.metrics?.recommended_tenure_months != null
                        ? `${eligibility.metrics.recommended_tenure_months} months`
                        : "—"}
                  </p>
                </div>
 
                <div>
                  <p className="text-sm text-muted-foreground">
                    Estimated monthly EMI
                  </p>
                  <p className="mt-1 font-semibold">
                    {formatCurrency(
                      eligibility?.emi ?? eligibility?.metrics?.emi
                    )}
                  </p>
                </div>
              </div>
            </Card>
 
            {/* Repayment capacity */}
            {eligibility?.metrics && (
              <Card>
                <h2 className="text-sm font-semibold">Repayment capacity</h2>
 
                <div className="mt-4 space-y-4">
                  {(() => {
                    const m = eligibility.metrics ?? {};
                    const rows: { label: string; value: string }[] = [];
 
                    // New API fields (with currency formatting)
                    if (m.eligible_amount != null)
                      rows.push({
                        label: "Eligible amount",
                        value: currency(m.eligible_amount),
                      });
 
                    if (m.emi != null)
                      rows.push({
                        label: "Estimated monthly EMI",
                        value: currency(m.emi),
                      });
 
                    if (m.interest_rate != null)
                      rows.push({
                        label: "Interest rate",
                        value: `${m.interest_rate}%`,
                      });
 
                    if (m.recommended_tenure_months != null)
                      rows.push({
                        label: "Recommended tenure",
                        value: `${m.recommended_tenure_months} months`,
                      });
 
                    // Legacy fields (kept for backwards compatibility)
                    if (m.verified_monthly_income != null)
                      rows.push({
                        label: "Verified monthly income",
                        value: currency(m.verified_monthly_income),
                      });
 
                    if (m.existing_monthly_emi != null)
                      rows.push({
                        label: "Existing monthly EMI",
                        value: currency(m.existing_monthly_emi),
                      });
 
                    if (m.foir_capacity != null)
                      rows.push({
                        label: "FOIR capacity",
                        value: currency(m.foir_capacity),
                      });
 
                    if (m.surplus_capacity != null)
                      rows.push({
                        label: "Surplus capacity",
                        value: currency(m.surplus_capacity),
                      });
 
                    return rows.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="text-muted-foreground">
                          {item.label}
                        </span>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ));
                  })()}
 
                  {eligibility.metrics.capacity_method && (
                    <p className="text-xs text-muted-foreground">
                      Calculation method:{" "}
                      {eligibility.metrics.capacity_method}
                    </p>
                  )}
                </div>
              </Card>
            )}
 
            {/* Credit scoring factors */}
            {(overallScore != null || hasScoreBreakdown) && (
              <Card>
                <div className="space-y-6">
                  {/* Header */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-base font-semibold">
                        Credit score breakdown
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Factors influencing your credit assessment
                      </p>
                    </div>
 
                    <div className="flex items-center gap-3 rounded-xl border bg-muted/30 px-4 py-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <span className="text-lg font-bold">
                          {overallScore ?? "—"}
                        </span>
                      </div>
 
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Overall score
                        </p>
                        <p className="text-sm font-semibold">
                          Grade {overallGrade ?? "—"}
                        </p>
                      </div>
                    </div>
                  </div>
 
                  {/* Score breakdown */}
                  {hasScoreBreakdown ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {breakdown.map((entry, index) => {
                        const score = Math.max(
                          0,
                          Math.min(100, entry.score)
                        );
                        const contribution =
                          entry.weight > 0
                            ? Math.round(entry.score * entry.weight) / 100
                            : null;
 
                        return (
                          <div
                            key={`${entry.factor}-${index}`}
                            className="rounded-xl border p-4 transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
                          >
                            <div className="mb-4 flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                  <span className="text-sm font-bold">
                                    {entry.factor.charAt(0)}
                                  </span>
                                </div>
 
                                <div>
                                  <p className="text-sm font-medium">
                                    {entry.factor}
                                  </p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {entry.description
                                      ? entry.description
                                      : entry.weight > 0
                                        ? `Weight ${entry.weight}%`
                                        : "Contribution to credit score"}
                                  </p>
                                </div>
                              </div>
 
                              <span className="shrink-0 rounded-lg bg-muted px-2.5 py-1 text-sm font-semibold tabular-nums">
                                {entry.score}
                              </span>
                            </div>
 
                            <div className="h-2 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary transition-all duration-500"
                                style={{ width: `${score}%` }}
                              />
                            </div>
 
                            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                              <span>
                                {entry.weight > 0
                                  ? `Weight ${entry.weight}%`
                                  : "Score"}
                              </span>
                              <span>
                                {contribution != null
                                  ? `${contribution} pts`
                                  : `${score}%`}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed p-6 text-center">
                      <p className="text-sm font-medium">
                        Credit factors are not available yet
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        The breakdown will appear once your assessment is
                        complete.
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            )}
 
            {/* Calculation explanation */}
            {/* {eligibility?.calculationSteps &&
              eligibility.calculationSteps.length > 0 && (
                <Card>
                  <h2 className="text-sm font-semibold">
                    How your eligibility was calculated
                  </h2>
 
                  <ol className="mt-4 space-y-4">
                    {eligibility.calculationSteps.map(
                      (step: any, index: number) => {
                        // Backwards-compatible: handle plain strings too
                        if (typeof step === "string") {
                          return (
                            <li
                              key={index}
                              className="text-sm text-muted-foreground"
                            >
                              {step}
                            </li>
                          );
                        }
 
                        return (
                          <li
                            key={index}
                            className="rounded-lg border bg-muted/20 p-3 text-sm"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                  {index + 1}
                                </span>
                                <div>
                                  <p className="font-medium">{step.step}</p>
                                  {step.how && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {step.how}
                                    </p>
                                  )}
                                </div>
                              </div>
 
                              {step.amount != null && (
                                <span className="shrink-0 text-sm font-semibold tabular-nums">
                                  {currency(step.amount)}
                                </span>
                              )}
                            </div>
                          </li>
                        );
                      }
                    )}
                  </ol>
                </Card>
              )} */}
 
            {/* Risk factors and limitations */}
            {(hasFactors || hasLimitations) && (
              <Card>
                <h2 className="text-sm font-semibold">
                  Risk factors and limitations
                </h2>
 
                {hasFactors && (
                  <ul className="mt-3 space-y-2">
                    {allFactors.map((factor, index) => {
                      const tone =
                        factor.severity === "HIGH"
                          ? "destructive"
                          : factor.severity === "MEDIUM"
                            ? "warning"
                            : "info";
 
                      return (
                        <li
                          key={index}
                          className="flex items-start justify-between gap-3 rounded-lg border bg-muted/20 p-3 text-sm"
                        >
                          <div>
                            <p className="font-medium">
                              {factor.label ?? factor.message ?? "—"}
                            </p>
                            {factor.message &&
                              factor.message !== factor.label && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {factor.message}
                                </p>
                              )}
                          </div>
 
                          {factor.code && (
                            <Pill tone={tone as any}>{factor.code}</Pill>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
 
                {hasLimitations && (
                  <div className="mt-4">
                    <p className="text-sm font-medium">Limitations</p>
 
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                      {risk!.limitations!.map((item: string, index: number) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
 
            {/* Missing documents */}
            {hasMissing && (
              <Card>
                <h2 className="text-sm font-semibold">Missing documents</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  {eligibility!.missing!.map(
                    (item: string, index: number) => (
                      <li key={index}>{item}</li>
                    )
                  )}
                </ul>
              </Card>
            )}
 
            {/* Rejection reasons */}
            {hasReasons && (
              <Card>
                <h2 className="text-sm font-semibold">
                  Why you're not eligible
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  {eligibility!.reasons!.map(
                    (item: string, index: number) => (
                      <li key={index}>{item}</li>
                    )
                  )}
                </ul>
              </Card>
            )}
 
            {/* Assessment metadata */}
            {eligibility?.assessment && (
              <p className="text-xs text-muted-foreground">
                Assessment engine:{" "}
                {eligibility.assessment.engine ?? "—"}
                {" · "}
                Run ID: {eligibility.assessment.runId ?? "—"}
                {" · "}
                Ruleset:{" "}
                {eligibility.assessment.rulesetVersion ?? "—"}
              </p>
            )}
          </>
        )}
      </div>
    </ProfileVerification>
  );
}
 
export default CreditPage;
 