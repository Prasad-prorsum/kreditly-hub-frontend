import {apiClient, apiClient2} from "./apiClient";
import type { ApiResponse } from "./types";
import { getStoredUserId } from "@/Store/storage";


export interface ApplicationQueryParams {
  userId: string | number;
  search?: string;
  page?: number;
  size?: number;
  startDate?: string;
  endDate?: string;
}

export const ApplicationsService = {
  /**
   * Get applications with server-side filtering and pagination
   */
  getApplications: async ({
    userId,
    search = "",
    page = 0,
    size = 10,
    startDate,
    endDate,
  }: ApplicationQueryParams): Promise<ApiResponse> => {
    const uid = String(userId || getStoredUserId());

    const response = await apiClient2.get(
      "/api/v1/loans/applications",
      {
        params: {
          user_id: uid,
          search: search || undefined,
          page,
          size,
          startDate,
          endDate,
        },
      }
    );

    return response as ApiResponse;
  },


  /**
   * Get details of a specific application
   */
  getApplicationDetails: async (applicationId: string, userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get(`/api/v1/loans/applications/${applicationId}`, {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

  /**
   * Get DigiLocker documents for an application
   */
  getDigiLockerDocuments: async (applicationId: string): Promise<ApiResponse> => {
    const response = await apiClient2.get(`/api/v1/loans/applications/${applicationId}/digilocker`);
    return response as ApiResponse;
  },
};

export const Applications = ApplicationsService;
export const DigiLocker = {
  getDocuments: ApplicationsService.getDigiLockerDocuments,
};
