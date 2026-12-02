import { apiClient2 } from "./apiClient";
import type { ApiResponse, TransactionQueryParams } from "./types";
import { getStoredUserId } from "@/Store/storage";


export const TransactionsService = {
  /**
   * Get transaction history
   */
getTransactions: async (
  userIdOrParams?: string | TransactionQueryParams,
  role?: "borrower" | "lender" | "all",
  status?: "completed" | "pending" | "failed" | string
): Promise<ApiResponse> => {
  let uid = getStoredUserId();
  let r = role;
  let s = status;
  let search: string | undefined;

  let fromDate: string | undefined;
  let toDate: string | undefined;
  let page = 0;
  let size = 10;
  let sortBy = "amount";
  let sortDirection: "ASC" | "DESC" = "DESC";

  if (
    typeof userIdOrParams === "object" &&
    userIdOrParams !== null
  ) {
    uid = userIdOrParams.userId || uid;
    r = userIdOrParams.role;
    s = userIdOrParams.status;
    search = userIdOrParams.search;

    fromDate = userIdOrParams.fromDate;
    toDate = userIdOrParams.toDate;

    page = userIdOrParams.page ?? 0;
    size = userIdOrParams.size ?? 10;
  } else if (
    typeof userIdOrParams === "string" &&
    userIdOrParams.trim()
  ) {
    uid = userIdOrParams;
  }

  const response = await apiClient2.get(
    "/api/v1/transactions",
    {
      params: {
        user_id: uid,
        page,
        size,
        sortBy,
        sortDirection,
        ...(r && r !== "all" ? { role: r } : {}),
        ...(s ? { status: s } : {}),
        ...(search ? { search } : {}),
        ...(fromDate && toDate ? { fromDate, toDate } : {}),
      },
    }
  );

  return response as ApiResponse;
},

  /**
   * Get transaction details by ID
   */
  getTransactionDetails: async (
    transactionId: string,
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get(`/api/v1/transactions/${transactionId}`, {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

  // Aliases for backward compatibility
  getTranscations: async (
    userId: string,
    role?: "borrower" | "lender",
    status?: "completed" | "pending" | "failed"
  ) => {
    return TransactionsService.getTransactions(userId, role, status);
  },
  transcationDetials: async (transactionId: string, userId?: string) => {
    return TransactionsService.getTransactionDetails(transactionId, userId);
  },
};

export const Transcations = TransactionsService;
export const Transactions = TransactionsService;
