import {apiClient, apiClient2} from "./apiClient";
import type { ApiResponse } from "./types";
import { getStoredUserId } from "@/Store/storage";

export const NotificationService = {
  /**
   * Get all notifications for user
   */
  getNotifications: async (userId?: string): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.get("/api/v1/notifications", {
      params: { user_id: uid },
    });
    return response as ApiResponse;
  },

  /**
   * Mark a notification as read
   */
  readNotification: async (
    notificationId: string,
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.patch(
      `/api/v1/notifications/${notificationId}/read`,
      {},
      {
        params: { user_id: uid },
      }
    );
    return response as ApiResponse;
  },


readAllNotification: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();
    const response = await apiClient2.patch(
      `/api/v1/notifications/read-all`,
      {},
      {
        params: { user_id: uid },
      }
    );
    return response as ApiResponse;
  },

 getUnreadCount: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const uid = userId || getStoredUserId();

    const response = await apiClient2.get(
      "/api/v1/notifications/unread-count",
      {
        params: {
          user_id: uid,
        },
      }
    );

    return response as ApiResponse;
  },
};


export const Notification = NotificationService;
