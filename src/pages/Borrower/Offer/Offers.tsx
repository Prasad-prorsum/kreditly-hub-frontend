
import { useEffect, useState } from "react";

import { currency } from "@/StaticData/static-data";

import {
  DataTable,
  Loading,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";
import { Borrower } from "@/AxiosService/Apiservice";
import { useSession } from "@/Store/session";

import DigitalSignature from "./DigitalSignature";
import { NoDataFound } from "@/CoreComponents/NoDataFound";
import { formatDate } from "@/CoreComponents/dateUtils";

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
  expiresAt?: string;
  matchScore?: number;
  tone?: string;
};

type LoanGroup = {
  reference: string;
  offers: Offer[];
  bestOffer?: Offer;
  bestOfferId?: string;
};

type Tier = {
  key: "best" | "moderate" | "average";
  label: string;
  tone: string;
  offer: Offer;
};

const toneToBar: Record<string, string> = {
  success: "bg-emerald-500",
  info: "bg-sky-500",
  warning: "bg-amber-500",
};

// Check natural offer expiry
const isOfferExpired = (expiresAt?: string) => {
  if (!expiresAt) return false;

  const expiryDate = new Date(expiresAt);

  if (isNaN(expiryDate.getTime())) return false;

  return expiryDate.getTime() < Date.now();
};

// Determine effective status without modifying API data
const getOfferStatus = (
  offer: Offer,
  loan: LoanGroup
): string => {
  const status = offer.status?.toUpperCase();

  if (status === "SIGNED") return "SIGNED";

  const hasSignedOffer = loan.offers?.some(
    (item) => item.status?.toUpperCase() === "SIGNED"
  );

  if (hasSignedOffer || isOfferExpired(offer.expiresAt)) {
    return "EXPIRED";
  }

  return status || "PENDING";
};

// Build Best / Moderate / Average cards
const buildTiers = (loan: LoanGroup): Tier[] => {
  const eligibleOffers = (loan.offers || []).filter((offer) => {
    const status = getOfferStatus(offer, loan);

    return (
      status === "AVAILABLE" ||
      status === "ACCEPTED" ||
      status === "SIGNED"
    );
  });

  if (eligibleOffers.length === 0) return [];

  const sorted = [...eligibleOffers].sort((a, b) => {
    const aScore = a.matchScore ?? 0;
    const bScore = b.matchScore ?? 0;

    if (bScore !== aScore) {
      return bScore - aScore;
    }

    return a.totalPayable - b.totalPayable;
  });

  // Prioritize backend-recommended offer
  const bestId =
    loan.bestOffer?.id || loan.bestOfferId;

  if (bestId) {
    const index = sorted.findIndex(
      (offer) => offer.id === bestId
    );

    if (index > 0) {
      const [best] = sorted.splice(index, 1);
      sorted.unshift(best);
    }
  }

  const tiers: Tier[] = [];

  const tierConfig = [
    {
      key: "best" as const,
      label: "Best",
      tone: "success",
    },
    {
      key: "moderate" as const,
      label: "Moderate",
      tone: "info",
    },
    {
      key: "average" as const,
      label: "Average",
      tone: "warning",
    },
  ];

  sorted.slice(0, 3).forEach((offer, index) => {
    tiers.push({
      ...tierConfig[index],
      offer,
    });
  });

  return tiers;
};

function OffersPage() {
  const { session, userId: currentUserId } = useSession();

  const UserId =
    currentUserId || session?.userId || "KRT-1";

  const [data, setData] = useState<LoanGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedOffer, setSelectedOffer] = useState<
    (Offer & { reference: string }) | null
  >(null);

  const [showSignature, setShowSignature] = useState(false);

  const [acceptingOffer, setAcceptingOffer] = useState<
    string | null
  >(null);

  // Fetch loan offers
  useEffect(() => {
    document.title = "Loan offers — Kreditly";

    const fetchLoanOffers = async () => {
      try {
        setIsLoading(true);

        const response =
          await Borrower.getLoanOffers(UserId);

        console.log(
          "Loan offers response ====>",
          response
        );

        if (response?.status) {
          setData(response.data || []);
        } else {
          setData([]);
        }
      } catch (error) {
        console.log("Loan offers error ====>", error);
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLoanOffers();
  }, [UserId]);

  // Accept offer
  const handleAcceptOffer = async (
    offer: Offer,
    reference: string
  ) => {
    try {
      setAcceptingOffer(offer.id);

      const response = await Borrower.acceptLoanOffer(
        offer.id,
        UserId
      );

      console.log(
        "Accept offer response ====>",
        response
      );

      if (response?.status) {
        setData((previousData) =>
          previousData.map((loan) => {
            if (loan.reference !== reference) {
              return loan;
            }

            return {
              ...loan,
              offers: loan.offers.map((item) =>
                item.id === offer.id
                  ? {
                      ...item,
                      status: "ACCEPTED",
                      tone: "success",
                    }
                  : item
              ),
            };
          })
        );
      }
    } catch (error: any) {
      console.error("Accept offer error:", error);

      console.error(
        "Error response:",
        error?.response?.data || error?.data || error
      );
    } finally {
      setAcceptingOffer(null);
    }
  };

  // Open digital signature
  const handleOpenSignature = (
    offer: Offer,
    reference: string
  ) => {
    setSelectedOffer({
      ...offer,
      reference,
    });

    setShowSignature(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Offer action based on status
  const renderOfferAction = (
    offer: Offer,
    loan: LoanGroup
  ) => {
    const status = getOfferStatus(offer, loan);

    if (status === "SIGNED") {
      return (
        <Button
          className="w-full"
          variant="outline"
          disabled
        >
          ✓ Document Signed
        </Button>
      );
    }

    if (status === "EXPIRED") {
      return (
        <Button
          className="w-full"
          variant="outline"
          disabled
        >
          Offer Expired
        </Button>
      );
    }

    if (status === "PENDING") {
      return (
        <Button
          className="w-full"
          variant="outline"
          disabled
        >
          Waiting for lender
        </Button>
      );
    }

    if (status === "AVAILABLE") {
      return (
        <Button
          className="w-full"
          disabled={acceptingOffer === offer.id}
          onClick={() =>
            handleAcceptOffer(offer, loan.reference)
          }
        >
          {acceptingOffer === offer.id
            ? "Accepting..."
            : "Accept offer"}
        </Button>
      );
    }

    if (status === "ACCEPTED") {
      return (
        <Button
          className="w-full"
          onClick={() =>
            handleOpenSignature(offer, loan.reference)
          }
        >
          Sign Digital Document
        </Button>
      );
    }

    return null;
  };

  // Render Best / Moderate / Average cards
  const renderTierCards = (loan: LoanGroup) => {
    const tiers = buildTiers(loan);

    if (tiers.length === 0) return null;

    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiers.map((tier) => {
          const { offer } = tier;

          const match = offer.matchScore ?? 0;

          const barClass =
            toneToBar[tier.tone] ?? "bg-primary";

          const status = getOfferStatus(offer, loan);

          return (
            <div
              key={tier.key}
              className="rounded-xl border bg-card p-4 shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <Pill tone={tier.tone as any}>
                  {tier.label}
                </Pill>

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
                  <p className="text-xs text-muted-foreground">
                    Rate
                  </p>
                  <p className="font-semibold">
                    {offer.rate}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    EMI
                  </p>
                  <p className="font-semibold">
                    {currency(offer.emi)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Fee
                  </p>
                  <p className="font-semibold">
                    {offer.processingFee}%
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
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, match)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4">
                <Pill
                  tone={
                    status === "SIGNED"
                      ? "success"
                      : status === "EXPIRED"
                        ? "warning"
                        : "info"
                  }
                >
                  {status}
                </Pill>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render lender comparison table
  const renderOfferTable = (loan: LoanGroup) => {
    if (!loan.offers?.length) return null;

    return (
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
          "Status",
          "Action",
        ]}
      >
        {loan.offers.map((offer) => {
          const status = getOfferStatus(offer, loan);

          const match = offer.matchScore ?? 0;

          const clamped = Math.max(
            0,
            Math.min(100, match)
          );

          const isBest =
            (loan.bestOffer?.id || loan.bestOfferId)
              ? offer.id ===
                (loan.bestOffer?.id || loan.bestOfferId)
              : false;

          return (
            <tr
              key={offer.id}
              className={
                isBest ? "bg-success-soft/50" : undefined
              }
            >
              <td className="px-4 py-3 font-medium text-foreground">
                {offer.id}

                {isBest && (
                  <Pill tone="success" className="ml-2">
                    Best value
                  </Pill>
                )}

                {status === "EXPIRED" && (
                  <Pill tone="warning" className="ml-2">
                    EXPIRED
                  </Pill>
                )}
              </td>

              <td className="px-4 py-3 text-muted-foreground">
                {offer.lender}
              </td>

              <td className="px-4 py-3 text-foreground">
                {currency(offer.amount)}
              </td>

              <td className="px-4 py-3">
                {offer.rate}%
              </td>

              <td className="px-4 py-3 text-muted-foreground">
                {offer.tenure} mo
              </td>

              <td className="px-4 py-3">
                {currency(offer.emi)}
              </td>

              <td className="px-4 py-3 text-muted-foreground">
                {offer.processingFee}%
              </td>

              <td className="px-4 py-3 font-medium">
                {currency(offer.totalPayable)}
              </td>

              <td className="px-4 py-3">
                <div className="min-w-[110px]">
                  <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                    <span>Match</span>
                    <span className="font-semibold tabular-nums">
                      {match.toFixed(1)}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{
                        width: `${clamped}%`,
                      }}
                    />
                  </div>
                </div>
              </td>

              <td className="px-4 py-3">
                <Pill
                  tone={
                    status === "SIGNED"
                      ? "success"
                      : status === "EXPIRED"
                        ? "warning"
                        : status === "AVAILABLE"
                          ? "info"
                          : "secondary"
                  }
                >
                  {status}
                </Pill>
              </td>

              <td className="min-w-[170px] px-4 py-3">
                {renderOfferAction(offer, loan)}
              </td>
            </tr>
          );
        })}
      </DataTable>
    );
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="w-full min-w-0 space-y-8">
      <PageHeader
        title="Loan offers"
        subtitle="Review and compare the offers received from interested lenders."
      />

      {/* Digital Signature */}
      {showSignature && selectedOffer && (
        <DigitalSignature
          offer={selectedOffer}
          onSuccess={(response) => {
            console.log(
              "Digital signature completed ====>",
              response
            );

            // Update only the selected loan reference
            setData((previousData) =>
              previousData.map((loan) => {
                if (
                  loan.reference !== selectedOffer.reference
                ) {
                  return loan;
                }

                return {
                  ...loan,
                  offers: loan.offers.map((item) =>
                    item.id === selectedOffer.id
                      ? {
                          ...item,
                          status: "SIGNED",
                          tone: "success",
                        }
                      : item
                  ),
                };
              })
            );

            setShowSignature(false);
            setSelectedOffer(null);
          }}
        />
      )}

      {data.length === 0 ? (
        <NoDataFound
          title="No loan offers found"
          description="There are currently no loan offers available."
        />
      ) : (
        <div className="space-y-10">
          {data.map((loan) => {
            return (
              <section
                key={loan.reference}
                className="w-full min-w-0 space-y-5"
              >
                {/* Loan Reference */}
                <div>
                  <p className="text-sm text-muted-foreground">
                    Loan Reference
                  </p>

                  <h2 className="text-lg font-semibold text-foreground">
                    {loan.reference}
                  </h2>
                </div>

                {/* Best / Moderate / Average */}
                {renderTierCards(loan)}

                {/* All Offers Table */}
                {loan.offers?.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-base font-semibold">
                      All lender offers
                    </h3>

                    {renderOfferTable(loan)}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default OffersPage;
