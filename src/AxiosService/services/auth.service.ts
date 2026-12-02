import apiClient, { apiClient2 } from "./apiClient";

import { RecoverIdentifierResponse } from "@/StaticData/BorrowerData";
import type {
  ApiResponse,
  AuthLoginRequest,
  AuthRegisterRequest,
  SendOtpRequest,
  VerifyOtpRequest,
} from "./types";

export const AuthService = {
  /**
   * Register a new user
   */
  register: async (data: AuthRegisterRequest): Promise<ApiResponse> => {
    const response = await apiClient2.post("/api/v1/user/register", data);
    return response as ApiResponse;
  },

 /**
 * Send OTP to phone/email
 */
sendOtp: async (
  phoneOrPayload: string | SendOtpRequest
): Promise<ApiResponse> => {

  const payload =
    typeof phoneOrPayload === "string"
      ? {
          phone: phoneOrPayload,

          identifier: phoneOrPayload,
          purpose: "registration"
        }
      : phoneOrPayload;

  const response = await apiClient2.post(
    "/api/v1/auth/otp/send",
    payload
  );

  return response as ApiResponse;
},

  /**
   * Verify OTP
   */
  verifyOtp: async (data: VerifyOtpRequest): Promise<ApiResponse> => {
    const response = await apiClient2.post("/api/v1/auth/otp/verify", data);
    return response as ApiResponse;
  },

  /**
   * Login user
   */
  login: async (data: AuthLoginRequest): Promise<ApiResponse> => {
    const response = await apiClient2.post("/api/v1/auth/login", data);
    return response as ApiResponse;
  },

   createRole: async (
  userId: string,
  role: string
): Promise<ApiResponse> => {
  const response = await apiClient2.post(
    "/api/v1/roles",
    { role },
    {
      headers: {
        "X-User-Id": userId,
      },
    }
  );

  return response as ApiResponse;
},
 
  /**
   * Get all roles assigned to a user
   *
   * GET /api/v1/roles/{user_id}
   */
  getUserRoles: async (
    userId: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      `/api/v1/roles/${userId}`
    );
 
    return response as ApiResponse;
  },

  recoverIdentifier : async (data: {
  aadhaarNumber: string;
  panNumber: string;  
}) => {
  const response = await apiClient2.post("/api/v1/auth/recover-identifier",{
      aadhaarNumber: data.aadhaarNumber,
      panNumber: data.panNumber,
    });
  // Simulate API response
  return response as ApiResponse;
},
 
};

export const Registration = AuthService;
