import { useEffect, useState } from "react";
import { ProfileVerification } from "../Profile/ProfileVerificationPopup";
 
import { Borrower } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";
import {
  DataTable,
  Loading,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";
 
import { useSession } from "@/Store/session";
 
type Offer = {
  id: string;
  lender: string;
  status?: string;
  rate: number;
  amount: number;
  tenure: number;
  emi: number;
  processingFee: number;
  totalPayable: number;
  expiresIn?: string;
  tone?: string;
  matchScore?: number;
};
 
type OfferGroup = {
  reference?: string;
  offers?: Offer[];
  bestOffer?: Offer & {
    reason?: string;
    creditScore?: number;
    grade?: string;
    riskLevel?: string;
    maxEligibleAmount?: number;
  };
};
 
type Tier = {
  key: "best" | "moderate" | "average";
  label: string;
  tone: string;
  offer: Offer;
};
 
// Normalise the API payload (array of groups, single group, or flat array)
// into a flat list of offers plus a set of best-offer IDs.
const normaliseOffers = (
  payload: any
): {
  offers: Offer[];
  bestOfferIds: Set<string>;
  bestOfferMeta: OfferGroup["bestOffer"] | null;
  references: string[];
} => {
  if (!payload) {
    return {
      offers: [],
      bestOfferIds: new Set(),
      bestOfferMeta: null,
      references: [],
    };
  }
 
  // Flat array of offers (legacy shape)
  if (Array.isArray(payload) && payload.length > 0 && !payload[0]?.offers) {
    const offers = payload.filter(
      (o) => o && typeof o === "object" && o.id
    ) as Offer[];
 
    const cheapest = offers.reduce<Offer | null>(
      (best, o) =>
        best === null || o.totalPayable < best.totalPayable ? o : best,
      null
    );
 
    return {
      offers,
      bestOfferIds: cheapest ? new Set([cheapest.id]) : new Set(),
      bestOfferMeta: null,
      references: [],
    };
  }
 
  // Array of groups: [{ reference, offers, bestOffer }]
  const groups: OfferGroup[] = Array.isArray(payload)
    ? payload
    : payload?.offers
      ? [payload as OfferGroup]
      : [];
 
  const offers: Offer[] = [];
  const bestOfferIds = new Set<string>();
  const references: string[] = [];
  let bestOfferMeta: OfferGroup["bestOffer"] | null = null;
 
  for (const group of groups) {
    if (group?.reference) references.push(group.reference);
 
    if (Array.isArray(group?.offers)) {
      for (const offer of group.offers) {
        if (offer && typeof offer === "object" && offer.id) {
          offers.push(offer);
        }
      }
    }
 
    if (group?.bestOffer?.id) {
      bestOfferIds.add(group.bestOffer.id);
      bestOfferMeta = group.bestOffer;
    }
  }
 
  // Fallback: if API didn't mark a best offer, pick the cheapest.
  if (bestOfferIds.size === 0 && offers.length > 0) {
    const cheapest = offers.reduce<Offer | null>(
      (best, o) =>
        best === null || o.totalPayable < best.totalPayable ? o : best,
      null
    );
    if (cheapest) bestOfferIds.add(cheapest.id);
  }
 
  return { offers, bestOfferIds, bestOfferMeta, references };
};
 
// Build the three "headline" picks. Sort by matchScore desc (then by
// totalPayable asc), then slice into best / moderate / average.
const buildTiers = (
  offers: Offer[],
  bestOfferIds: Set<string>
): Tier[] => {
  if (offers.length === 0) return [];
 
  const sorted = [...offers].sort((a, b) => {
    const aScore = a.matchScore ?? 0;
    const bScore = b.matchScore ?? 0;
    if (bScore !== aScore) return bScore - aScore;
    return a.totalPayable - b.totalPayable;
  });
 
  // Ensure the backend-marked best offer is first if present.
  const bestFromApi = sorted.find((o) => bestOfferIds.has(o.id));
  if (bestFromApi) {
    const idx = sorted.findIndex((o) => o.id === bestFromApi.id);
    if (idx > 0) {
      sorted.splice(idx, 1);
      sorted.unshift(bestFromApi);
    }
  }
 
  const tiers: Tier[] = [];
 
  if (sorted[0]) {
    tiers.push({
      key: "best",
      label: "Best",
      tone: "success",
      offer: sorted[0],
    });
  }
 
  if (sorted[1]) {
    tiers.push({
      key: "moderate",
      label: "Moderate",
      tone: "info",
      offer: sorted[1],
    });
  }
 
  if (sorted[2]) {
    tiers.push({
      key: "average",
      label: "Average",
      tone: "warning",
      offer: sorted[2],
    });
  }
 
  return tiers;
};
 
const toneToBar: Record<string, string> = {
  success: "bg-emerald-500",
  info: "bg-sky-500",
  warning: "bg-amber-500",
};
 
function ComparePage() {
  const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId || "KRT-1";
 
  const [offers, setOffers] = useState<Offer[]>([]);
  const [bestOfferIds, setBestOfferIds] = useState<Set<string>>(new Set());
  const [bestOfferMeta, setBestOfferMeta] =
    useState<OfferGroup["bestOffer"] | null>(null);
  const [references, setReferences] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
 
  useEffect(() => {
    document.title = "Compare offers — Kreditly";
 
    if (userId) {
      getLoanOffers(userId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
 
  const getLoanOffers = async (id: string | number) => {
    try {
      setIsLoading(true);
 
      const response = await Borrower.getCompareOffers(id);
 
      console.log("Loan offers response ====>", response);
 
      if (response?.status === true) {
        const { offers, bestOfferIds, bestOfferMeta, references } =
          normaliseOffers(response.data);
 
        setOffers(offers);
        setBestOfferIds(bestOfferIds);
        setBestOfferMeta(bestOfferMeta);
        setReferences(references);
      } else {
        setOffers([]);
        setBestOfferIds(new Set());
        setBestOfferMeta(null);
        setReferences([]);
      }
    } catch (error: any) {
      console.log("Loan offers error ====>", error);
      setOffers([]);
      setBestOfferIds(new Set());
      setBestOfferMeta(null);
      setReferences([]);
    } finally {
      setIsLoading(false);
    }
  };
 
  if (isLoading) return <Loading />;
 
  const tiers = buildTiers(offers, bestOfferIds);
 
  return (
    <ProfileVerification feature="Compare">
      <div className="space-y-6">
        <PageHeader
          title="Compare offers"
          subtitle="The lowest total payable is highlighted as the best value."
        />
 
        {/* Top: three headline picks (Best / Moderate / Average) */}
        {tiers.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {tiers.map((tier) => {
              const { offer } = tier;
              const match = offer.matchScore ?? 0;
              const barClass = toneToBar[tier.tone] ?? "bg-primary";
 
              return (
                <div
                  key={tier.key}
                  className="rounded-xl border bg-card p-4 shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Pill tone={tier.tone as any}>{tier.label}</Pill>
                    <span className="text-xs text-muted-foreground">
                      {offer.id}
                    </span>
                  </div>
 
                  <p className="mt-3 text-base font-semibold">
                    {offer.lender}
                  </p>
 
                  <p className="mt-1 text-xs text-muted-foreground">
                    {currency(offer.amount)} · {offer.tenure} mo
                  </p>
 
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Rate</p>
                      <p className="font-semibold">{offer.rate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">EMI</p>
                      <p className="font-semibold">{currency(offer.emi)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Fee</p>
                      <p className="font-semibold">
                        {currency(offer.processingFee)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Total payable
                      </p>
                      <p className="font-semibold">
                        {currency(offer.totalPayable)}
                      </p>
                    </div>
                  </div>
 
                  {/* Match % bar */}
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Match</span>
                      <span className="font-semibold tabular-nums">
                        {match.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${barClass} transition-all duration-500`}
                        style={{ width: `${Math.max(0, Math.min(100, match))}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
 
        {/* Best offer highlight (reason, grade, risk) */}
        {bestOfferMeta && (
          <div className="rounded-xl border border-success/30 bg-success-soft/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Recommended offer
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {bestOfferMeta.lender}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    ({bestOfferMeta.id})
                  </span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {currency(bestOfferMeta.totalPayable)} total payable ·{" "}
                  {bestOfferMeta.rate}% · {bestOfferMeta.tenure} months
                </p>
              </div>
 
              <div className="text-right">
                {bestOfferMeta.matchScore != null && (
                  <p className="text-sm font-semibold">
                    {bestOfferMeta.matchScore.toFixed(1)}% match
                  </p>
                )}
                {bestOfferMeta.grade && (
                  <p className="text-xs text-muted-foreground">
                    Grade {bestOfferMeta.grade}
                    {bestOfferMeta.riskLevel
                      ? ` · ${bestOfferMeta.riskLevel} risk`
                      : ""}
                  </p>
                )}
              </div>
            </div>
 
            {bestOfferMeta.reason && (
              <p className="mt-3 text-xs text-muted-foreground">
                {bestOfferMeta.reason}
              </p>
            )}
          </div>
        )}
 
        {/* Table with a footer row per offer showing match % */}
        {offers.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <p className="text-sm font-medium">No offers available yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Once lenders respond to your application, their offers will
              appear here.
            </p>
          </div>
        ) : (
          <DataTable
            head={[
              "Offer",
              "Lender",
              "Amount",
              "Rate",
              "Tenure",
              "EMI",
              "Fee",
              "Total payable",
              "Match",
            ]}
          >
            {offers.map((o) => {
              const isBest = bestOfferIds.has(o.id);
              const match = o.matchScore ?? 0;
              const clamped = Math.max(0, Math.min(100, match));
 
              return (
                <tr
                  key={o.id}
                  className={isBest ? "bg-success-soft/50" : undefined}
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    {o.id}
                    {isBest && (
                      <Pill tone="success" className="ml-2">
                        Best value
                      </Pill>
                    )}
                  </td>
 
                  <td className="px-4 py-3 text-muted-foreground">
                    {o.lender}
                  </td>
 
                  <td className="px-4 py-3 text-foreground">
                    {currency(o.amount)}
                  </td>
 
                  <td className="px-4 py-3 text-foreground">{o.rate}%</td>
 
                  <td className="px-4 py-3 text-muted-foreground">
                    {o.tenure} mo
                  </td>
 
                  <td className="px-4 py-3 text-foreground">
                    {currency(o.emi)}
                  </td>
 
                  <td className="px-4 py-3 text-muted-foreground">
                    {currency(o.processingFee)}
                  </td>
 
                  <td className="px-4 py-3 font-medium text-foreground">
                    {currency(o.totalPayable)}
                  </td>
 
                  {/* Match % column with mini bar */}
                  <td className="px-4 py-3">
                    <div className="min-w-[110px]">
                      <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                        <span>Match</span>
                        <span className="font-semibold tabular-nums">
                          {match.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${clamped}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </DataTable>
        )}
 
        {references.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Reference{references.length > 1 ? "s" : ""}:{" "}
            {references.join(", ")}
          </p>
        )}
      </div>
    </ProfileVerification>
  );
}
 
export default ComparePage;
 