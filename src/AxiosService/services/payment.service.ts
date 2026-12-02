import {apiClient, apiClient2} from "./apiClient";
import type { ApiResponse } from "./types";

const PaymentService = {
  /**
   * Validate payment
   *
   * POST /api/v1/payments/validate?user_id={userId}
   */
  validatePayment: async (
    data: {
      loanNumber: string;
      mobileNumber: string;
      amount: number;
      repaymentId: string;
    },
    userId: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/payments/validate",
      data,
      {
        params: {
          user_id: userId,
        },
      }
    );

    return response.data as ApiResponse;
  },

  /**
   * Initiate payment
   *
   * GET /api/v1/payments/initiate/{repayment_id}?user_id={userId}
   */
  initiatePayment: async (
    repaymentId: string,
    userId: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      `/api/v1/payments/initiate/${repaymentId}`,
      {
        params: {
          user_id: userId,
        },
      }
    );

    return response.data as ApiResponse;
  },

  /**
   * Confirm payment
   *
   * POST /api/v1/payments/{repayment_id}/confirm?user_id={userId}
   */
 confirmPayment: async (
  repaymentId: string,
  data: {
    paymentId: string;
    paymentMethod: string;
    paymentProvider: string;
    status: "SUCCESS" | "FAILED" | "PROCESSING";
  },
  userId: string
): Promise<ApiResponse> => {
  console.log("Payment status",data)
  const response = await apiClient2.post(
    `/api/v1/payments/${repaymentId}/confirm`,
    data,
    {
      params: {
        user_id: userId,
      },
    }
  );

  return response.data as ApiResponse;
},

  /**
   * Get payment status
   *
   * GET /api/v1/payments/status/{payment_id}?user_id={userId}
   */
  getPaymentStatus: async (
    paymentId: string,
    userId: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      `/api/v1/payments/status/${paymentId}`,
      {
        params: {
          user_id: userId,
        },
      }
    );

    return response.data as ApiResponse;
  },

  /**
   * Get payment details
   *
   * GET /api/v1/payments/{payment_id}?user_id={userId}
   */
  getPaymentDetails: async (
    paymentId: string,
    userId: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      `/api/v1/payments/${paymentId}`,
      {
        params: {
          user_id: userId,
        },
      }
    );

    return response.data as ApiResponse;
  },
};

export const Payment = PaymentService;

export { PaymentService };

export default PaymentService;