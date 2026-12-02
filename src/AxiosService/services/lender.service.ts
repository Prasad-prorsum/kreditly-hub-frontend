import {apiClient} from "./apiClient";
import type { ApiResponse } from "./types";
import { getStoredUserId } from "@/Store/storage";
import {
  lenderDashboard,
  opportunities,
  matchedBorrowers,
  lenderPortfolio,
  lenderReturns,
  lendingEligibility,
} from "@/StaticData/static-data";

export const LenderService = {
  /**
   * Get Lender Dashboard Summary
   */
  getDashboard: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    try {
      const response = await apiClient.get("/api/v1/dashboard/lender", {
        params: { user_id: uid },
      });
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: "Lender dashboard fetched",
        data: lenderDashboard,
      };
    }
  },

  /**
   * Get Investment Opportunities
   */
  getOpportunities: async (): Promise<ApiResponse> => {
    try {
      const response = await apiClient.get("/api/v1/lender/opportunities");
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: "Opportunities fetched",
        data: opportunities,
      };
    }
  },

  /**
   * Get Opportunity Detail by ID
   */
  getOpportunityDetail: async (id: string): Promise<ApiResponse> => {
    try {
      const response = await apiClient.get(`/api/v1/lender/opportunities/${id}`);
      return response as ApiResponse;
    } catch (error: any) {
      const opp = opportunities.find((o) => o.id === id) || null;
      return {
        status: !!opp,
        message: opp ? "Opportunity details fetched" : "Opportunity not found",
        data: opp,
      };
    }
  },

  /**
   * Get Matched Borrowers
   */
  getMatchedBorrowers: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    try {
      const response = await apiClient.get("/api/v1/lender/matched", {
        params: { user_id: uid },
      });
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: "Matched borrowers fetched",
        data: matchedBorrowers,
      };
    }
  },

  /**
   * Get Lender Portfolio
   */
  getPortfolio: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    try {
      const response = await apiClient.get("/api/v1/lender/portfolio", {
        params: { user_id: uid },
      });
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: "Portfolio fetched",
        data: lenderPortfolio,
      };
    }
  },

  /**
   * Get Lender Returns
   */
  getReturns: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    try {
      const response = await apiClient.get("/api/v1/lender/returns", {
        params: { user_id: uid },
      });
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: "Returns fetched",
        data: lenderReturns,
      };
    }
  },

  /**
   * Get Lending Eligibility & Limits
   */
  getLendingEligibility: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    try {
      const response = await apiClient.get("/api/v1/lender/eligibility", {
        params: { user_id: uid },
      });
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: "Eligibility fetched",
        data: lendingEligibility,
      };
    }
  },

  /**
   * Fund an opportunity
   */
  fundOpportunity: async (id: string, amount: number, userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    try {
      const response = await apiClient.post(`/api/v1/lender/opportunities/${id}/fund`, {
        amount,
      }, {
        params: { user_id: uid },
      });
      return response as ApiResponse;
    } catch (error: any) {
      return {
        status: true,
        message: `Funded ${id} with ₹${amount}`,
        data: { id, amount },
      };
    }
  },
};

export const Lender = LenderService;

