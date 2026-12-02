/**
 * Mock API layer. Every screen talks to these functions, so swapping the
 * bodies for real fetch() calls later requires no UI changes.
 */
import * as data from "@/StaticData/static-data";
import type { EntityType, Role } from "@/StaticData/static-data";

const delay = <T,>(value: T, ms = 350): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

export const api = {
  /* auth */
  requestOtp: (identifier: string) => delay({ ok: true, identifier, sentTo: identifier }),
  verifyOtp: (code: string) =>
    delay(
      code === data.OTP_CODE
        ? { ok: true as const }
        : { ok: false as const, error: "Incorrect OTP. Use 123456 for the demo." },
    ),
  register: (payload: { fullName: string; email: string; phone: string }) =>
    delay({ ok: true as const, ...payload }, 500),
  recoverIdentifier: (value: string) =>
    delay(
      value.trim()
        ? {
            ok: true as const,
            message: `If an account matches ${value.trim()}, we've sent the linked phone number and email to it.`,
          }
        : { ok: false as const, error: "Enter a phone number or email to search." },
      500,
    ),


  /* public */
  getMarketing: () => delay(data.marketing, 0),

  /* borrower */
  getBorrowerDashboard: () => delay(data.borrowerDashboard),
  getRecommendedProducts: () => delay(data.recommendedProducts),
  getApplications: () => delay(data.borrowerApplications),
  getLoanOffers: () => delay(data.loanOffers),
  getCreditProfile: () => delay(data.creditProfile),
  getBorrowerLoans: () => delay(data.borrowerActiveLoans),
  getRepayments: () => delay(data.repaymentSchedule),
  submitApplication: (payload: Record<string, unknown>) =>
    delay({ ok: true, reference: `KB-APP-${Math.floor(20000 + Math.random() * 900)}`, payload }, 700),

  /* lender */
  getLenderDashboard: () => delay(data.lenderDashboard),
  getOpportunities: () => delay(data.opportunities),
  getMatchedBorrowers: () => delay(data.matchedBorrowers),
  getOpportunity: (id: string) => delay(data.opportunities.find((o) => o.id === id) ?? null),
  getPortfolio: () => delay(data.lenderPortfolio),
  getReturns: () => delay(data.lenderReturns),
  getLendingEligibility: () => delay(data.lendingEligibility),
  fundOpportunity: (id: string, amount: number) => delay({ ok: true, id, amount }, 700),

  /* shared */
  getTicketDetails: (ticketId: string) => {
    const ticket = data.fakeTicketDetails;
    if (!ticket) {
      return delay(null, 500);
    }
    return delay(ticket, 500);
  },
  getTransactions: () => delay(data.transactions),
  getNotifications: () => delay(data.notifications),
  getSupportTickets: () => delay(data.supportTickets),
  getFaqs: () => delay(data.faqs),
  getRequiredDocuments: (roles: Role[], entity: EntityType) =>
    delay(
      data.documentCatalog.filter(
        (d) => d.entity.includes(entity) && d.roles.some((r) => roles.includes(r)),
      ),
    ),
};

export const qk = {
  borrowerDashboard: ["borrower", "dashboard"],
  products: ["borrower", "products"],
  applications: ["borrower", "applications"],
  offers: ["borrower", "offers"],
  credit: ["borrower", "credit"],
  borrowerLoans: ["borrower", "loans"],
  repayments: ["borrower", "repayments"],
  lenderDashboard: ["lender", "dashboard"],
  opportunities: ["lender", "opportunities"],
  matched: ["lender", "matched"],
  portfolio: ["lender", "portfolio"],
  returns: ["lender", "returns"],
  eligibility: ["lender", "eligibility"],
  transactions: ["shared", "transactions"],
  notifications: ["shared", "notifications"],
  tickets: ["shared", "tickets"],
  faqs: ["shared", "faqs"],
  ticketDetails: (id: string) => ["shared", "tickets", id],
  documents: (roles: Role[], entity: EntityType) => ["shared", "documents", roles.join("+"), entity],
};
