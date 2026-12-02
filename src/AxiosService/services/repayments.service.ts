
import { apiClient2 } from "./apiClient";

import type {
  ApiResponse,
  PaymentCheckRequest,
  PaymentExecuteRequest,
  RepaymentQueryParams,
} from "./types";

import { getStoredUserId } from "@/Store/storage";

export const RepaymentService = {
  /**
   * Get repayments / EMI schedule
   */
  getRepayments: async (
    userIdOrParams?: string | RepaymentQueryParams,
    status?: "Upcoming" | "Paid" | "Overdue" | string,
    loanId?: string,
    sortDirection: "ASC" | "DESC" = "DESC"
  ): Promise<ApiResponse> => {
    let uid = getStoredUserId();
    let stat = status;
    let lid = loanId;
    let direction = sortDirection;

    if (
      typeof userIdOrParams === "object" &&
      userIdOrParams !== null
    ) {
      uid = userIdOrParams.userId || uid;
      stat = userIdOrParams.status;
      lid = userIdOrParams.loanId;
    } else if (
      typeof userIdOrParams === "string" &&
      userIdOrParams.trim()
    ) {
      uid = userIdOrParams;
    }

    const response = await apiClient2.get("/api/v1/repayments", {
      params: {
        user_id: uid,
        ...(stat ? { status: stat } : {}),
        sortDirection: direction,
        ...(lid ? { loan_id: lid } : {}),
      },
    });

    return response as ApiResponse;
  },

  /**
   * Get repayments with date range / this month
   */
  getRepayment: async (
    userIdOrParams?: string | RepaymentQueryParams,
    status?: "Upcoming" | "Paid" | "Overdue" | string,
    loanId?: string,
    sortDirection: "ASC" | "DESC" = "DESC"
  ): Promise<ApiResponse> => {
    let uid = getStoredUserId();
    let stat = status;
    let lid = loanId;
    let fromDate: string | undefined;
    let toDate: string | undefined;
    let page = 0;
    let size = 200;
    let direction = sortDirection;

    if (
      typeof userIdOrParams === "object" &&
      userIdOrParams !== null
    ) {
      uid = userIdOrParams.userId || uid;
      stat = userIdOrParams.status;
      lid = userIdOrParams.loanId;
      fromDate = userIdOrParams.fromDate;
      toDate = userIdOrParams.toDate;
      page = userIdOrParams.page ?? 0;
      size = userIdOrParams.size ?? 20;
    } else if (
      typeof userIdOrParams === "string" &&
      userIdOrParams.trim()
    ) {
      uid = userIdOrParams;
    }

    const hasDateRange = Boolean(fromDate && toDate);

    const response = await apiClient2.get(
      hasDateRange
        ? "/api/v1/repayments"
        : "/api/v1/repayments/this-month",
      {
        params: {
          user_id: uid,
          sortDirection: direction,
          ...(hasDateRange ? { fromDate, toDate, page, size } : {}),
          ...(stat ? { status: stat } : {}),
          ...(lid ? { loan_id: lid } : {}),
        },
      }
    );

    return response as ApiResponse;
  },

  /**
   * Get single repayment installment detail
   */
  getRepaymentDetails: async (
    repaymentId: string,
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();

    const response = await apiClient2.get(
      `/api/v1/repayments/${repaymentId}`,
      {
        params: { user_id: uid },
      }
    );

    return response as ApiResponse;
  },
};

export const PaymentsService = {
  /**
   * Check payment status and fetch pending dues
   */
  checkPayment: async (
    data: PaymentCheckRequest
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/payments/check",
      data
    );

    return response as ApiResponse;
  },

  /**
   * Process EMI / Loan payment
   */
  makePayment: async (
    data: PaymentExecuteRequest
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/payments",
      data
    );

    return response as ApiResponse;
  },

  // Alias for backward compatibility
  makeaPayment: async (
    data: PaymentExecuteRequest
  ): Promise<ApiResponse> => {
    return PaymentsService.makePayment(data);
  },
};

export const Repayment = RepaymentService;
export const Payments = PaymentsService;
