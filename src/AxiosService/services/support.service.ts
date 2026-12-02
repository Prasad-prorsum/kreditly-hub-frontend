import { apiClient2} from "./apiClient";
import type { ApiResponse, SupportTicketCreateRequest } from "./types";
import { getStoredUserId } from "@/Store/storage";
 
export const SupportService = {
  /**
   * Raise a new support ticket
   */
  raiseTicket: async (
    data: SupportTicketCreateRequest,
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.post("/api/v1/tickets", data, {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },
 
  /**
   * Get all tickets for user
   */
  getTickets: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get("/api/v1/tickets", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },
 
  /**
   * Get details of a specific ticket
   */
  getTicketDetails: async (
    ticketId: string,
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get(`/api/v1/tickets/${ticketId}`, {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },
};
 
export const Support = SupportService;
 