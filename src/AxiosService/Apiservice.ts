/**
 * Apiservice.ts - Re-exports structured services for backwards compatibility.
 * All core API logic is maintained in src/services/.
 */
import {
  LenderAnalyticsResponse,
  LenderReturnsResponse,
  LenderPortfolioResponse,
  LenderMatchedBorrowersResponse,
  LenderOpportunitiesResponse,
  LenderOpportunityDetailResponse,
  LenderEligibilityResponse,
  LenderFundOpportunityResponse,
} from "@/StaticData/LenderData";
 
const Lender = {
  getAnalytics: async () => {
    try {
      const response = LenderAnalyticsResponse.success;
 
      console.log(
        "Lender analytics response ====>",
        response
      );
 
      return response;
    } catch (error) {
      console.log(
        "Lender analytics error ====>",
        error
      );
 
      throw error;
    }
  },
  getReturns: async () => {
    try {
      const response =
        LenderReturnsResponse.success;
 
      console.log(
        "Lender returns response ====>",
        response
      );
 
      return response;
    } catch (error) {
      console.log(
        "Lender returns error ====>",
        error
      );
 
      throw error;
    }
  },
 
  getPortfolio: async () => {
    try {
      const response =
        LenderPortfolioResponse.success;
 
      console.log(
        "Lender portfolio response ====>",
        response
      );
 
      return response;
    } catch (error) {
      console.log(
        "Lender portfolio error ====>",
        error
      );
 
      throw error;
    }
  },
 getMatchedBorrowers: async () => {
    try {
      const response =
        LenderMatchedBorrowersResponse.success;
 
      console.log(
        "Matched borrowers response ====>",
        response
      );
 
      return response;
    } catch (error) {
      console.log(
        "Matched borrowers error ====>",
        error
      );
 
      throw error;
    }
  },
 getOpportunities: async () => {
    try {
      const response =
        LenderOpportunitiesResponse.success;
 
      console.log(
        "Lender opportunities response ====>",
        response
      );
 
      return response;
    } catch (error) {
      console.log(
        "Lender opportunities error ====>",
        error
      );
 
      throw error;
    }
  },
   getOpportunity: async (id: string) => {
    const response = LenderOpportunityDetailResponse.success;
 
    if (response.data?.id === id) {
      return response;
    }
 
    return LenderOpportunityDetailResponse.failed;
  },
 
  getLendingEligibility: async () => {
    const response = LenderEligibilityResponse.success;
    return response;
  },
 
  fundOpportunity: async (id: string, amount: number) => {
    console.log("Funding opportunity:", {
      id,
      amount,
    });
 
    const response = LenderFundOpportunityResponse.success;
 
    return response;
  },
 
};
 
export { Lender};
 
 
export * from "@/AxiosService/services";
export { apiClient as default } from "@/AxiosService/services/apiClient";
