import {apiClient, apiClient2} from "./apiClient";
import type {
  ApiResponse,
  DigitalSignRequest,
  MatchedLendersRequest,
  SubmitLoanApplicationRequest,
} from "./types";
import { getStoredUserId } from "@/Store/storage";


export interface ActiveLoanQueryParams {
  user_id?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: "ASC" | "DESC";
}

export const BorrowerService = {
  /**
   * Get Borrower Dashboard Summary
   */
  getDashboard: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get("/api/v1/dashboard/borrower", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

 getActiveLoans: async (
  params: ActiveLoanQueryParams
): Promise<ApiResponse> => {
  const response = await apiClient2.get("/api/v1/loans/active", {
    params: {
      user_id: params.user_id || getStoredUserId(),
      search: params.search || undefined,
      fromDate: params.fromDate || undefined,
      toDate: params.toDate || undefined,
      page: params.page ?? 0,
      size: params.size ?? 10,
      sortBy: params.sortBy ?? "outstanding",
      sortDirection: params.sortDirection ?? "DESC",
    },
  });

  return response as ApiResponse;
},

  /**
   * Get Credit Profile & Score
   */
  getCreditProfile: async (userId?: string | number): Promise<ApiResponse> => {
    const uid = String(userId || getStoredUserId());
    const response = await apiClient.get("/api/v1/loans/credit-profile", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

  /**
   * Get Loan Offers
   */
  getLoanOffers: async (userId?: string | number): Promise<ApiResponse> => {
    const uid = String(userId || getStoredUserId());
    const response = await apiClient2.get("/api/v1/apply/offers", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },
getCompareOffers:async (userId?: string | number): Promise<ApiResponse> => {
    const uid = String(userId || getStoredUserId());
    const response = await apiClient.get("/api/v1/apply/offers", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },
  /**
   * Validate Profile for Loan Eligibility
   */
  validateLoanProfile: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get("/api/v1/apply/validate-profile", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

  /**
   * Get Matched Lenders based on loan amount
   */
  getMatchedLenders: async (data: MatchedLendersRequest): Promise<ApiResponse> => {
    const uid = data.UserId || data.userId || getStoredUserId();
    const response = await apiClient.get("/api/v1/apply/matched-lenders", {
      params: {
        user_id: uid,
        amount: data.amount,
      },
    });
    return response as ApiResponse;
  },

  /**
   * Submit Loan Application
   */
  submitLoanApplication: async (data: SubmitLoanApplicationRequest): Promise<ApiResponse> => {
    const uid = data.UserId || data.userId || getStoredUserId();
    const response = await apiClient2.post("/api/v1/apply/submit", data, {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

  /**
   * Get Required Documents for Loan Application
   */
  getRequiredDocuments: async (_data?: any): Promise<ApiResponse> => {
    const response = await apiClient2.get("/api/documents");
    return response as ApiResponse;
  },

  /**
   * Get Profile Documents
   */
  getProfileDocuments: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get("/api/v1/profile/documents", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

 /**
 * Accept a loan offer
 */
acceptLoanOffer: async (
  offerId: string,
  userId?: string | number
): Promise<ApiResponse> => {
  const uid = String(userId || getStoredUserId());

  const response = await apiClient2.post(
    `/api/v1/apply/offers/${encodeURIComponent(offerId)}/accept`,
    null,
    {
      params: {
        user_id: uid,
      },
    }
  );

  return response as ApiResponse;
},
/**
 * Digitally sign loan document
 */
signDigitalDocument: async (
  offerId: string,
  data: DigitalSignRequest,
  userId?: string | number
): Promise<ApiResponse> => {
  const uid = String(userId || getStoredUserId());

  const response = await apiClient2.post(
    `/api/v1/apply/offers/${encodeURIComponent(offerId)}/sign`,
    data,
    {
      params: {
        user_id: uid,
      },
    }
  );

  return response as ApiResponse;
},

  runCreditAssessment: async (
  userId?: string | number
): Promise<ApiResponse> => {
  const uid = String(userId || getStoredUserId());

  const response = await apiClient.post(
    `/api/v1/credit/${encodeURIComponent(uid)}/assess`,
    null,
    {
      params: {
        wait: true,
        process_documents: true,
      },
    }
  );

  return response as ApiResponse;
},

getCreditEligibility: async (
  userId?: string | number
): Promise<ApiResponse> => {
  const uid = String(userId || getStoredUserId());

  const response = await apiClient.get(
    `/api/v1/credit/${encodeURIComponent(uid)}/eligibility`
  );

  return response as ApiResponse;
},

getCreditRisk: async (
  userId?: string | number
): Promise<ApiResponse> => {
  const uid = String(userId || getStoredUserId());

  const response = await apiClient.get(
    `/api/v1/credit/${encodeURIComponent(uid)}/risk`
  );

  return response as ApiResponse;
},


};

export const Borrower = BorrowerService;
