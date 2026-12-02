import {apiClient, apiClient2,apiClient3 } from "./apiClient";
import { getStoredUserId } from "@/Store/storage";

import type {
  ApiResponse,
  BankDetailsPayload,
  DocumentUploadPayload,
  EntityDetailsPayload,
  FinancialInformationPayload,
  KycPayload,
  UserInformationPayload,
} from "./types";


/* =========================================================
   Helpers
========================================================= */

const getUserId = (userId?: string) => {
  return userId || getStoredUserId();
};

const userConfig = (userId?: string) => {
  const uid = getUserId(userId);

  return {
    params: {
      user_id: uid,
    },
    headers: {
      "X-User-Id": uid,
    },
  };
};

/* =========================================================
   Profile Submit Payload
========================================================= */

export interface ProfileSubmitPayload {
  userInformation?: UserInformationPayload;
  entityDetails?: EntityDetailsPayload;
  kyc?: KycPayload;
  bankDetails?: BankDetailsPayload;
  financialInformation?: FinancialInformationPayload;
}

/* =========================================================
   Profile Service
========================================================= */

const ProfileService = {
  /* =======================================================
     PROFILE
  ======================================================= */

  /**
   * Get complete profile
   * GET /api/v1/profile
   */
  getProfile: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Get profile completion
   * GET /api/v1/profile/completion
   */
  getProfileCompletion: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/completion",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     USER INFORMATION
  ======================================================= */

  /**
   * Get User Information
   * GET /api/v1/profile/user-information
   */
  getUserInformation: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/user-information",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save User Information - PUT
   * PUT /api/v1/profile/user-information
   */
  saveUserInformation: async (
    payload: UserInformationPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/user-information",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save User Information - POST
   * POST /api/v1/profile/user-information
   */
  createUserInformation: async (
    payload: UserInformationPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/profile/user-information",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Update User Information
   * PUT /api/v1/profile/user-information
   */
  updateUserInformation: async (
    userId: string,
    payload: UserInformationPayload
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/user-information",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     ENTITY DETAILS
  ======================================================= */

  /**
   * Get Entity Details
   * GET /api/v1/profile/entity-details
   */
  getEntityDetails: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/entity-details",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save Entity Details - PUT
   * PUT /api/v1/profile/entity-details
   */
  saveEntityDetails: async (
    payload: EntityDetailsPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/entity-details",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save Entity Details - POST
   * POST /api/v1/profile/entity-details
   */
  createEntityDetails: async (
    payload: EntityDetailsPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/profile/entity-details",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Update Entity Details
   * PUT /api/v1/profile/entity-details
   */
  updateEntityDetails: async (
    userId: string,
    payload: EntityDetailsPayload
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/entity-details",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     KYC
  ======================================================= */

  /**
   * Get KYC
   * GET /api/v1/profile/kyc
   */
  getKyc: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/kyc",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save KYC - PUT
   * PUT /api/v1/profile/kyc
   */
  saveKyc: async (
    payload: KycPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/kyc",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save KYC - POST
   * POST /api/v1/profile/kyc
   */
  createKyc: async (
    payload: KycPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    console.log("bujiiiii----> ",payload)
    const response = await apiClient2.post(
      "/api/v1/profile/kyc",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Update KYC
   * PUT /api/v1/profile/kyc
   */
  updateKyc: async (
    userId: string,
    payload: KycPayload
  ): Promise<ApiResponse> => {
      console.log("bujiiiii00000----> ",payload)

    const response = await apiClient2.put(
      "/api/v1/profile/kyc",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     BANK DETAILS
  ======================================================= */

  /**
   * Get Bank Details
   * GET /api/v1/profile/bank-details
   */
  getBankDetails: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/bank-details",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save Bank Details - PUT
   * PUT /api/v1/profile/bank-details
   */
  saveBankDetails: async (
    payload: BankDetailsPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/bank-details",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save Bank Details - POST
   * POST /api/v1/profile/bank-details
   */
  createBankDetails: async (
    payload: BankDetailsPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/profile/bank-details",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Update Bank Details
   * PUT /api/v1/profile/bank-details
   */
  updateBankDetails: async (
    userId: string,
    payload: BankDetailsPayload
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/bank-details",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     FINANCIAL INFORMATION
  ======================================================= */

  /**
   * Get Financial Information
   * GET /api/v1/profile/financial-information
   */
  getFinancialInformation: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/financial-information",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save Financial Information - PUT
   * PUT /api/v1/profile/financial-information
   */
  saveFinancialInformation: async (
    payload: FinancialInformationPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/financial-information",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Save Financial Information - POST
   * POST /api/v1/profile/financial-information
   */
  createFinancialInformation: async (
    payload: FinancialInformationPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/profile/financial-information",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Update Financial Information
   * PUT /api/v1/profile/financial-information
   */
  updateFinancialInformation: async (
    userId: string,
    payload: FinancialInformationPayload
  ): Promise<ApiResponse> => {
    const response = await apiClient2.put(
      "/api/v1/profile/financial-information",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     WHOLE PROFILE SUBMIT
  ======================================================= */

  /**
   * Submit complete/partial profile
   *
   * POST /api/v1/profile/submit
   *
   * Only the sections supplied in the payload
   * will be submitted.
   */
  submitProfile: async (
    payload: ProfileSubmitPayload,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/profile/submit",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /* =======================================================
     DOCUMENTS
  ======================================================= */

  /**
   * Get Required Documents
   * GET /api/v1/profile/required-documents
  //  */
  // getRequiredDocuments: async (): Promise<ApiResponse> => {
  //   const response = await apiClient2.get(
  //     "/api/v1/profile/required-documents"
  //   );

  //   return response as ApiResponse;
  // },


   
  /**
 * Get Required Documents
 * GET /api/v1/required-documents
 */
/**
 * Get Required Documents
 * GET /api/v1/required-documents
 */
getRequiredDocuments: async ({
  role,
  entityType,
  profileCategory,
  profileValue,
  purposeCategory,
  purpose,
}: {
  role: "BORROWER" | "LENDER";
  entityType: "INDIVIDUAL" | "ORGANIZATION";
  profileCategory?: string;
  profileValue?: string;
  purposeCategory?: string;
  purpose?: string;
}): Promise<ApiResponse> => {
  const response = await apiClient2.get("/api/documents", {
    params: {
      role,
      entityType,
      ...(profileCategory && { profileCategory }),
      ...(profileValue && { profileValue }),
      ...(purposeCategory && { purposeCategory }),
      ...(purpose && { purpose }),
    },
  });

  return response as ApiResponse;
},

  /**
   * Get Uploaded/List Documents
   * GET /api/v1/profile/documents
   */
  getDocuments: async (
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.get(
      "/api/v1/profile/documents",
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Upload Document Metadata
   * POST /api/v1/profile/documents
   */
  uploadDocument: async (
    userId: string,
    payload: DocumentUploadPayload
  ): Promise<ApiResponse> => {
    const response = await apiClient2.post(
      "/api/v1/profile/documents",
      payload,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Upload Document File
   * POST /api/v1/profile/documents/upload
   */
  uploadDocumentFile: async (
    userId?: string,
    formData?: FormData
  ): Promise<ApiResponse> => {
    const config = userConfig(userId);
    const response = await apiClient2.post(
      "/api/v1/profile/documents/upload",
      formData,
      {
        params: config.params,
        headers: {
          ...config.headers,
        },
      }
    );

    return response as ApiResponse;
  },

  /**
   * Submit Documents
   * POST /api/v1/profile/documents/submit
   */
  submitDocuments: async (
    userId?: string,
    formData?: FormData | Record<string, any>
  ): Promise<ApiResponse> => {
    const config = userConfig(userId);
    const response = await apiClient2.post(
      "/api/v1/profile/documents/submit",
      formData,
      {
        params: config.params,
        headers: {
          ...config.headers,
        },
      }
    );

    return response as ApiResponse;
  },

  /**
   * Download Document
   * GET /api/v1/profile/documents/{documentId}/file
   */
  downloadDocumentFile: async (
    documentId: string,
    userId?: string
  ): Promise<Blob> => {
    const response = await apiClient2.get(
      `/api/v1/profile/documents/${documentId}/file`,
      {
        ...userConfig(userId),
        responseType: "blob",
      }
    );

    return response as Blob;
  },

  /**
   * Download Individual File
   * GET /api/v1/profile/documents/{documentId}/files/{fileId}
   */
  downloadOneFile: async (
    documentId: string,
    fileId: string,
    userId?: string
  ): Promise<Blob> => {
    const response = await apiClient2.get(
      `/api/v1/profile/documents/${documentId}/files/${fileId}`,
      {
        ...userConfig(userId),
        responseType: "blob",
      }
    );

    return response as Blob;
  },

  /**
   * Delete Individual File
   * DELETE /api/v1/profile/documents/{documentId}/files/{fileId}
   */
  deleteOneFile: async (
    documentId: string,
    fileId: string,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.delete(
      `/api/v1/profile/documents/${documentId}/files/${fileId}`,
      userConfig(userId)
    );

    return response as ApiResponse;
  },

  /**
   * Delete Document
   * DELETE /api/v1/profile/documents/{documentId}
   */
  deleteDocument: async (
    documentId: string,
    userId?: string
  ): Promise<ApiResponse> => {
    const response = await apiClient2.delete(
      `/api/v1/profile/documents/${documentId}`,
      userConfig(userId)
    );

    return response as ApiResponse;
  },
  
 
// submitForProcessing: async (
//   userId?: string
// ): Promise<ApiResponse> => {
//   const config = userConfig(userId);

//   console.log("Processing API request:", {
//     userId: getUserId(userId),
//     baseURL: apiClient.defaults.baseURL,
//     endpoint: "/api/v1/processing/submit",
//   });

//   const response = await apiClient.post(
//     "/api/v1/processing/submit",
//     {},
//     {
//       params: config.params,
//       headers: {
//         ...config.headers,
//       },
//     }
//   );

//   return response as ApiResponse;
// },



// 1. Verify Profile - POST


// verifyProfile: async (
//   userId: string
// ): Promise<ApiResponse> => {
//   const response = await apiClient.post(
//     "/api/v1/verification/submit",
//     { userId },
//     userConfig(userId)
//   );

//   return response as ApiResponse;
// },

getVerificationStatus: async (
  userId: string
): Promise<ApiResponse> => {
  const response = await apiClient2.get(
    `/api/v1/verification/${userId}/status`,
    userConfig(userId)
  );

  return response as ApiResponse;
},



/**
 * Start Profile Verification
 * POST /api/v1/profile-verifier
 */
startProfileVerification: async (
  userId?: string,
  rerun: boolean = false,
  documentsUpdated: boolean = false

): Promise<ApiResponse> => {
  const response = await apiClient3.post(
    "/api/v1/profile-verifier",
    {
      user_id: getUserId(userId),
      rerun,
      documents_updated: documentsUpdated,

    },
    userConfig(userId)
  );

  return response as ApiResponse;
},

/**
 * Get Profile Verification Result
 * GET /api/v1/profile-verifier/user/{user_id}
 */
getProfileVerificationResult: async (
  userId?: string
): Promise<ApiResponse> => {
  const response = await apiClient3.get(
    `/api/v1/profile-verifier/user/${getUserId(userId)}`,
    userConfig(userId)
  );

  return response as ApiResponse;
},



};
export const Profile = ProfileService;

export { ProfileService };

export default ProfileService;