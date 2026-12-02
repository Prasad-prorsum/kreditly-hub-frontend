import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { ProfileService } from "@/AxiosService/services/profile.service";

/* =========================================================
   TYPES
========================================================= */

export interface ProfileCompletionSection {
  status: string;
}

export interface ProfileCompletionData {
  percentage: number;
  basicInfo?: ProfileCompletionSection;
  kyc?: ProfileCompletionSection;
  financial?: ProfileCompletionSection;
  // bankDetails?: ProfileCompletionSection;
  documents?: ProfileCompletionSection;
  [key: string]: any;
}

export interface ProfileState {
  userId: string | null;
  entity: "individual" | "organization";
  fields: Record<string, string>;
  uploadedDocs: Record<string, string>;
  completion: ProfileCompletionData | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  initialized: boolean;
}

/* =========================================================
   INITIAL STATE
========================================================= */

const initialState: ProfileState = {
  userId: null,
  entity: "individual",
  fields: {},
  uploadedDocs: {},
  completion: null,
  loading: false,
  saving: false,
  error: null,
  initialized: false,
};

/* =========================================================
   HELPERS
========================================================= */

const getResponseData = (response: any) => {
  return response?.data ?? response ?? null;
};

const setFieldBoth = (
  target: Record<string, string>,
  sectionKey: string,
  fieldKey: string,
  value: any
) => {
  if (value !== undefined && value !== null) {
    const str = String(value);

    target[`${sectionKey}.${fieldKey}`] = str;
    target[fieldKey] = str;
  }
};

/* =========================================================
   THUNKS
========================================================= */

/**
 * Fetch all profile data and completion
 */
export const fetchProfileData = createAsyncThunk(
  "profile/fetchProfileData",
  async (userId: string, { rejectWithValue }) => {
    try {
      const [
        userRes,
        entityRes,
        kycRes,
        financialRes,
        bankRes,
        documentsRes,
        completionRes,
      ] = await Promise.allSettled([
        ProfileService.getUserInformation(userId),
        ProfileService.getEntityDetails(userId),
        ProfileService.getKyc(userId),
        ProfileService.getFinancialInformation(userId),
        ProfileService.getBankDetails(userId),
        ProfileService.getDocuments(userId),
        ProfileService.getProfileCompletion(userId),
      ]);

      return {
        userId,

        user:
          userRes.status === "fulfilled"
            ? getResponseData(userRes.value)
            : null,

        entity:
          entityRes.status === "fulfilled"
            ? getResponseData(entityRes.value)
            : null,

        kyc:
          kycRes.status === "fulfilled"
            ? getResponseData(kycRes.value)
            : null,

        financial:
          financialRes.status === "fulfilled"
            ? getResponseData(financialRes.value)
            : null,

        bank:
          bankRes.status === "fulfilled"
            ? getResponseData(bankRes.value)
            : null,

        documents:
          documentsRes.status === "fulfilled"
            ? getResponseData(documentsRes.value)
            : null,

        completion:
          completionRes.status === "fulfilled"
            ? getResponseData(completionRes.value)
            : null,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to load profile data"
      );
    }
  }
);

/**
 * Fetch profile completion only
 */
export const fetchProfileCompletion = createAsyncThunk(
  "profile/fetchProfileCompletion",
  async (userId: string, { rejectWithValue }) => {
    try {
      const response =
        await ProfileService.getProfileCompletion(userId);

      return getResponseData(response);
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch profile completion"
      );
    }
  }
);

/**
 * Save user information
 */
export const saveUserInformation = createAsyncThunk(
  "profile/saveUserInformation",
  async (
    {
      userId,
      payload,
    }: {
      userId: string;
      payload: any;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response =
        await ProfileService.saveUserInformation(
          payload,
          userId
        );

      dispatch(fetchProfileCompletion(userId));

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to save user information"
      );
    }
  }
);

/**
 * Save entity details
 */
export const saveEntityDetails = createAsyncThunk(
  "profile/saveEntityDetails",
  async (
    {
      userId,
      payload,
    }: {
      userId: string;
      payload: any;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response =
        await ProfileService.saveEntityDetails(
          payload,
          userId
        );

      dispatch(fetchProfileCompletion(userId));

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to save entity details"
      );
    }
  }
);

/**
 * Save KYC
 */
export const saveKyc = createAsyncThunk(
  "profile/saveKyc",
  async (
    {
      userId,
      payload,
    }: {
      userId: string;
      payload: any;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response =
        await ProfileService.saveKyc(payload, userId);
      console.log("checking response",payload);
      dispatch(fetchProfileCompletion(userId));

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to save KYC"
      );
    }
  }
);

/**
 * Save financial information
 */
export const saveFinancialInformation = createAsyncThunk(
  "profile/saveFinancialInformation",
  async (
    {
      userId,
      payload,
    }: {
      userId: string;
      payload: any;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response =
        await ProfileService.saveFinancialInformation(
          payload,
          userId
        );

      dispatch(fetchProfileCompletion(userId));

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to save financial information"
      );
    }
  }
);

/**
 * Save bank details
 */
export const saveBankDetails = createAsyncThunk(
  "profile/saveBankDetails",
  async (
    {
      userId,
      payload,
    }: {
      userId: string;
      payload: any;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response =
        await ProfileService.saveBankDetails(
          payload,
          userId
        );

      dispatch(fetchProfileCompletion(userId));

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to save bank details"
      );
    }
  }
);

/**
 * Upload profile document
 *
 * Backend:
 * POST /api/v1/profile/documents/upload
 *
 * FormData:
 * documentId
 * file
 * mode
 */
export const uploadProfileDocument = createAsyncThunk(
  "profile/uploadDocument",
  async (
    {
      userId,
      documentId,
      file,
    }: {
      userId: string;
      documentId: string;
      file: File;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      console.log("Uploading document:", {
        userId,
        documentId,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      });

      const formData = new FormData();

      formData.append("documentId", documentId);
      formData.append("file", file);
      formData.append("mode", "replace");

      const response =
        await ProfileService.uploadDocumentFile(
          userId,
          formData
        );

      console.log("Upload response:", response);

      const document = response?.data;

      if (!document?.documentId) {
        throw new Error(
          "Upload succeeded but document information was not returned"
        );
      }

      /*
       * Store only serializable backend information.
       * DO NOT store File object.
       */
      dispatch(
        setDocumentUploaded({
          id: document.documentId,
          value:
            document.fileUrl || document.fileName || "Uploaded",
        })
      );

      await dispatch(
        fetchProfileCompletion(userId)
      );

      return document;
    } catch (error: any) {
      console.error(
        "Document upload failed:",
        error
      );

      console.error(
        "Backend response:",
        error?.response?.data
      );

      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to upload document"
      );
    }
  }
);

/**
 * Delete profile document
 */
export const deleteProfileDocument = createAsyncThunk(
  "profile/deleteDocument",
  async (
    {
      userId,
      documentId,
    }: {
      userId: string;
      documentId: string;
    },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await ProfileService.deleteDocument(
        documentId,
        userId
      );

      dispatch(fetchProfileCompletion(userId));

      return documentId;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to remove document"
      );
    }
  }
);

/**
 * Submit complete profile documents
 */

// export const submitProfileDocuments = createAsyncThunk(
//   "profile/submitDocuments",
//   async (
//     {
//       userId,
//       documentFiles,
//     }: {
//       userId: string;
//       documentFiles: Record<string, File>;
//     },
//     { dispatch, rejectWithValue }
//   ) => {
//     try {
//       // 1. Build FormData from files selected by the user.
//       const formData = new FormData();

//       Object.entries(documentFiles).forEach(
//         ([documentId, file]) => {
//           if (file instanceof File) {
//             formData.append(documentId, file);
//           }
//         }
//       );

//       // 2. Submit the selected documents first.
//       // Existing uploaded documents remain untouched.
//       if (Object.keys(documentFiles).length > 0) {
//         await ProfileService.submitDocuments(
//           userId,
//           formData
//         );
//       }

//       // 3. Start processing only after document submission succeeds.
//       await ProfileService.submitForProcessing(userId);

//       // 4. Refresh completion and uploaded-document data.
//       await dispatch(fetchProfileData(userId)).unwrap();

//       return { success: true };
//     } catch (error: any) {
//       console.error("Profile submission failed:", error);
//       console.error(
//         "Backend response:",
//         error?.response?.data
//       );

//       return rejectWithValue(
//         error?.response?.data?.detail ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Failed to submit profile"
//       );
//     }
//   }
// );


// export const submitForProcessing = createAsyncThunk(
//   "profile/submitForProcessing",
//   async (
//     { userId }: { userId: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       const response = await ProfileService.submitForProcessing(userId);

//       return response;
//     } catch (error: any) {
//       console.error("Submit for processing failed:", error);

//       return rejectWithValue(
//         error?.data?.message ||
//           error?.message ||
//           error?.originalError?.response?.data?.message ||
//           "Failed to submit profile for processing"
//       );
//     }
//   }
// );


 
export const submitProfileDocuments = createAsyncThunk(
  "profile/submitDocuments",
  async (
    {
      userId,
      documentFiles,
    }: {
      userId: string;
      documentFiles: Record<string, File>;
    },
    { rejectWithValue, dispatch }
  ) => {
    try {
      const files = Object.entries(documentFiles).filter(
        ([, file]) => file instanceof File
      );
 
      console.log("Submitting profile documents", {
        userId,
        fileCount: files.length,
        documentIds: files.map(([id]) => id),
      });
 
      // Step 1: Upload selected files, if any.
      if (files.length > 0) {
        const formData = new FormData();
 
        files.forEach(([documentId, file]) => {
          formData.append(documentId, file, file.name);
        });
 
        try {
          const uploadResult =
            await ProfileService.submitDocuments(userId, formData);
 
          console.log("Documents upload successful:", uploadResult);
        } catch (error: any) {
          console.error("Documents upload request failed:", {
            message: error?.message,
            status: error?.response?.status,
            response: error?.response?.data,
            url: error?.config?.url,
          });
 
          return rejectWithValue(
            error?.response?.data?.detail ||
              error?.response?.data?.message ||
              `Document upload failed: ${error?.message || "Network error"}`
          );
        }
      }
 
      // Step 2: Submit the profile for processing.
      try {
  //       const processingResult =
  // await startAndPollProfileVerification(userId);
 
  //       console.log("Profile processing submission successful:", processingResult);
 
        // Refresh profile state after successful submission.
        await dispatch(fetchProfileData(userId));
 
        return {
          success: true,
        };
      } catch (error: any) {
        console.error("Profile processing request failed:", {
          message: error?.message,
          status: error?.response?.status,
          response: error?.response?.data,
          url: error?.config?.url,
        });
 
        return rejectWithValue(
          error?.response?.data?.detail ||
            error?.response?.data?.message ||
            `Profile processing failed: ${error?.message || "Network error"}`
        );
      }
    } catch (error: any) {
      console.error("Unexpected profile submission error:", error);
 
      return rejectWithValue(
        error?.message || "Failed to submit profile"
      );
    }
  }
);
 
const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
export const startAndPollProfileVerification = async (
  userId: string,
  rerun: boolean = false,
  documentsUpdated: boolean = false
) => {
  try {
    // Step 1: Trigger verification
    const startResponse =
      await ProfileService.startProfileVerification(
        userId,
        rerun,
        documentsUpdated
      );

    console.log("Profile verification triggered:", startResponse);

    // Step 2: Fetch current verification status once
    const statusResponse =
      await ProfileService.getProfileVerificationResult(userId);

    console.log("Current verification status:", statusResponse);

    return statusResponse;
  } catch (error) {
    console.error("Profile verification request failed:", error);
    throw error;
  }
};
// export const submitForProcessing = createAsyncThunk(
//   "profile/submitForProcessing",
//   async (
//     { userId }: { userId: string },
//     { rejectWithValue, dispatch }
//   ) => {
//     try {
//       console.log("Starting profile processing...", { userId });

//       const processingResult =
//         await ProfileService.submitForProcessing(userId);

//       console.log(
//         "Profile processing submission successful:",
//         processingResult
//       );

//       // Call verifyProfile thunk directly from this thunk
//       const verificationResult = await dispatch(
//         verifyProfile({ userId })
//       ).unwrap();

//       return {
//         success: true,
//         processingResult,
//         verificationResult,
//       };
//     } catch (error: any) {
//       console.error("Profile processing/verification failed:", error);

//       return rejectWithValue(
//         error?.response?.data?.detail ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Profile processing failed"
//       );
//     }
//   }
// );
 
// export const verifyProfile = createAsyncThunk(
//   "profile/verifyProfile",
//   async (
//     { userId }: { userId: string },
//     { rejectWithValue, dispatch }
//   ) => {
//     try {
//       console.log("Starting profile verification...", { userId });

//       const verificationResult =
//         await ProfileService.verifyProfile(userId);

//       console.log(
//         "Profile verification submission successful:",
//         verificationResult
//       );

//       // Refresh profile data after successful verification
//       try {
//         await dispatch(fetchProfileData(userId)).unwrap();
//       } catch (refreshError) {
//         console.error("Profile refresh failed:", refreshError);
//       }

//       return {
//         success: true,
//         verificationResult,
//       };

//     } catch (error: any) {
//       console.error("Profile verification request failed:", error);

//       console.error("Request diagnostics:", {
//         message: error?.message,
//         code: error?.code,
//         status: error?.response?.status,
//         response: error?.response?.data,
//         url: error?.config?.url,
//         method: error?.config?.method,
//         baseURL: error?.config?.baseURL,
//       });

//       return rejectWithValue(
//         error?.response?.data?.detail ||
//           error?.response?.data?.message ||
//           error?.message ||
//           "Profile verification failed"
//       );
//     }
//   }
// );


const NOT_A_FILE = ["", "null", "undefined", "none", "pending", "not_uploaded", "false", "n/a"];
 
const extractFileName = (v: any): string | null => {
  if (typeof v === "string") {
    return NOT_A_FILE.includes(v.trim().toLowerCase()) ? null : v.trim();
  }
  if (v && typeof v === "object") {
    const s =
      v.file_name ?? v.fileName ?? v.file_url ?? v.fileUrl ??
      v.original_name ?? v.originalName ?? v.name;
    return typeof s === "string" && !NOT_A_FILE.includes(s.trim().toLowerCase())
      ? s.trim()
      : null;
  }
  return null; // booleans and null never count as uploaded
};

/* =========================================================
   SLICE
========================================================= */

const profileSlice = createSlice({
  name: "profile",

  initialState,

  reducers: {
    setField: (
      state,
      action: PayloadAction<{
        key: string;
        value: string;
      }>
    ) => {
      const { key, value } = action.payload;

      state.fields[key] = value;

      // Also store shorthand key
      // Example:
      // user.fullName -> fullName
      if (key.includes(".")) {
        const shortKey = key.split(".")[1];

        if (shortKey) {
          state.fields[shortKey] = value;
        }
      }
    },

    setEntity: (
      state,
      action: PayloadAction<
        "individual" | "organization"
      >
    ) => {
      state.entity = action.payload;
    },

setDocumentUploaded: (
  state,
  action: PayloadAction<{
    id: string;
    value: string;
  }>
) => {
  state.uploadedDocs[action.payload.id] =
    action.payload.value;
},

    removeDocumentUploaded: (
      state,
      action: PayloadAction<string>
    ) => {
      delete state.uploadedDocs[action.payload];
    },

    clearProfile: () => {
      return initialState;
    },
  },

  /* =======================================================
     EXTRA REDUCERS
  ======================================================= */

  extraReducers: (builder) => {
    /* =====================================================
       FETCH PROFILE DATA
    ===================================================== */

    builder
      .addCase(
        fetchProfileData.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchProfileData.fulfilled,
        (state, action) => {
          const data = action.payload;

          state.loading = false;
          state.initialized = true;
          state.userId = data.userId;

          /* USER INFO */

          if (data.user) {
            const d = data.user;

            setFieldBoth(
              state.fields,
              "user",
              "fullName",
              d.fullName
            );

            setFieldBoth(
              state.fields,
              "user",
              "email",
              d.email
            );

            setFieldBoth(
              state.fields,
              "user",
              "phone",
              d.phone
            );

            setFieldBoth(
              state.fields,
              "user",
              "dob",
              d.dob
            );

            setFieldBoth(
              state.fields,
              "user",
              "incorporationDate",
              d.incorporationDate
            );

            setFieldBoth(
              state.fields,
              "user",
              "address",
              d.address
            );
          }

          /* ENTITY DETAILS */

          if (data.entity) {
            const d = data.entity;

            const entityValue =
              d.entity ?? d.entityType;

            if (
              entityValue === "individual" ||
              entityValue === "organization"
            ) {
              state.entity = entityValue;
            }

            setFieldBoth(
              state.fields,
              "entity",
              "occupation",
              d.occupation
            );

            setFieldBoth(
              state.fields,
              "entity",
              "orgName",
              d.orgName
            );

            setFieldBoth(
              state.fields,
              "entity",
              "orgType",
              d.orgType
            );

            setFieldBoth(
              state.fields,
              "entity",
              "cin",
              d.cin
            );
          }

          /* KYC */

          if (data.kyc) {
            const d = data.kyc;

            setFieldBoth(
              state.fields,
              "kyc",
              "pan",
              d.pan
            );

            setFieldBoth(
              state.fields,
              "kyc",
              "aadhaar",
              d.aadhaar
            );

            setFieldBoth(
              state.fields,
              "kyc",
              "gst",
              d.gst
            );

             const investorFieldPattern =
    /^(?:investor|kyc)\.(?:investorFullName|investorPan|investorAadhaar|investorPhone)(?:_\d+)?$/;

  const investorShortFieldPattern =
    /^(?:investorFullName|investorPan|investorAadhaar|investorPhone)(?:_\d+)?$/;

  Object.keys(state.fields).forEach((key) => {
    if (
      investorFieldPattern.test(key) ||
      investorShortFieldPattern.test(key)
    ) {
      delete state.fields[key];
    }
  });

  // Restore investors returned by Get KYC API.
  const investors = Array.isArray(d.investors)
    ? d.investors
    : [];

  investors.forEach((investor: any, index: number) => {
    const investorNumber = index + 1;

    const suffix =
      investorNumber === 1
        ? ""
        : `_${investorNumber}`;

    const investorFields = {
      investorFullName: investor.investorFullName ?? "",
      investorPan: investor.investorPan ?? "",
      investorAadhaar: investor.investorAadhaar ?? "",
      investorPhone: investor.investorPhone ?? "",
    };

    Object.entries(investorFields).forEach(
      ([fieldName, value]) => {
        const fieldId = `${fieldName}${suffix}`;
        const stringValue = String(value ?? "");

        // Store both possible section keys.
        state.fields[`investor.${fieldId}`] = stringValue;
        state.fields[`kyc.${fieldId}`] = stringValue;

        // Store shorthand key for compatibility.
        state.fields[fieldId] = stringValue;
      }
    );
  });

          }

          /* FINANCIAL */

          if (data.financial) {
            const d = data.financial;

            setFieldBoth(
              state.fields,
              "financial",
              "monthlyIncome",
              d.monthlyIncome
            );

            setFieldBoth(
              state.fields,
              "financial",
              "employer",
              d.employer
            );

            setFieldBoth(
              state.fields,
              "financial",
              "existingEmi",
              d.existingEmi
            );

            setFieldBoth(
              state.fields,
              "financial",
              "loanPurpose",
              d.loanPurpose
            );
          }

          /* BANK */

          if (data.bank) {
            const d = data.bank;

            setFieldBoth(
              state.fields,
              "bank",
              "accountHolder",
              d.accountHolder
            );

            setFieldBoth(
              state.fields,
              "bank",
              "accountNumber",
              d.accountNumber
            );

            setFieldBoth(
              state.fields,
              "bank",
              "ifsc",
              d.ifsc
            );

            setFieldBoth(
              state.fields,
              "bank",
              "bankName",
              d.bankName
            );
          }

 
/* DOCUMENTS */
 
const docs: any = data.documents;
const uploaded: Record<string, string> = {};
 
const addDocument = (id: unknown, value: unknown) => {
  if (
    id === null ||
    id === undefined ||
    !String(id).trim()
  ) {
    return;
  }
 
  let fileName: unknown = value;
 
  if (value && typeof value === "object") {
    const doc = value as Record<string, unknown>;
 
    fileName =
      doc.fileName ??
      doc.file_name ??
      doc.originalName ??
      doc.original_name ??
      doc.fileUrl ??
      doc.file_url ??
      doc.name;
  }
 
  if (typeof fileName !== "string" || !fileName.trim()) {
    return;
  }
 
  const normalizedName = fileName.trim();
 
  if (
    [
      "null",
      "undefined",
      "none",
      "not_uploaded",
      "false",
      "pending",
      "n/a",
    ].includes(normalizedName.toLowerCase())
  ) {
    return;
  }
 
  uploaded[String(id).trim()] = normalizedName;
};
 
const addDocumentRecord = (doc: any) => {
  if (!doc || typeof doc !== "object") return;
 
  const id =
    doc.documentId ??
    doc.document_id ??
    doc.documentType ??
    doc.document_type ??
    doc.documentKey ??
    doc.document_key ??
    doc.id ??
    doc.type;
 
  addDocument(id, doc);
};
 
let records: any = docs;
 
// Handle nested response structures.
if (docs && !Array.isArray(docs) && typeof docs === "object") {
  records = docs.documents ?? docs.items ?? docs.data ?? docs;
}
 
if (Array.isArray(records)) {
  records.forEach(addDocumentRecord);
} else if (records && typeof records === "object") {
  Object.entries(records).forEach(([key, value]) => {
    addDocument(key, value);
  });
}
 
// Update only when the API returned a document collection.
if (docs !== null && docs !== undefined) {
  state.uploadedDocs = uploaded;
}
 
console.log("Restored uploaded documents:", state.uploadedDocs);
 
 

          /* COMPLETION */

          if (data.completion) {
            state.completion =
              data.completion;
          }
        }
      )

      .addCase(
        fetchProfileData.rejected,
        (state, action) => {
          state.loading = false;

          state.error =
            (action.payload as string) ||
            "Failed to load profile";
        }
      );

    /* =====================================================
       FETCH COMPLETION
    ===================================================== */

    builder.addCase(
      fetchProfileCompletion.fulfilled,
      (state, action) => {
        if (action.payload) {
          state.completion =
            action.payload;
        }
      }
    );

    /* =====================================================
       SAVE USER / ENTITY / KYC / FINANCIAL / BANK
    ===================================================== */

    builder

      /* USER */

      .addCase(
        saveUserInformation.pending,
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )

      .addCase(
        saveUserInformation.fulfilled,
        (state) => {
          state.saving = false;
        }
      )

      .addCase(
        saveUserInformation.rejected,
        (state, action) => {
          state.saving = false;

          state.error =
            (action.payload as string) ||
            "Failed to save user information";
        }
      )

      /* ENTITY */

      .addCase(
        saveEntityDetails.pending,
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )

      .addCase(
        saveEntityDetails.fulfilled,
        (state) => {
          state.saving = false;
        }
      )

      .addCase(
        saveEntityDetails.rejected,
        (state, action) => {
          state.saving = false;

          state.error =
            (action.payload as string) ||
            "Failed to save entity details";
        }
      )

      /* KYC */

      .addCase(
        saveKyc.pending,
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )

      .addCase(
        saveKyc.fulfilled,
        (state) => {
          state.saving = false;
        }
      )

      .addCase(
        saveKyc.rejected,
        (state, action) => {
          state.saving = false;

          state.error =
            (action.payload as string) ||
            "Failed to save KYC";
        }
      )

      /* FINANCIAL */

      .addCase(
        saveFinancialInformation.pending,
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )

      .addCase(
        saveFinancialInformation.fulfilled,
        (state) => {
          state.saving = false;
        }
      )

      .addCase(
        saveFinancialInformation.rejected,
        (state, action) => {
          state.saving = false;

          state.error =
            (action.payload as string) ||
            "Failed to save financial information";
        }
      )

      /* BANK */

      .addCase(
        saveBankDetails.pending,
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )

      .addCase(
        saveBankDetails.fulfilled,
        (state) => {
          state.saving = false;
        }
      )

      .addCase(
        saveBankDetails.rejected,
        (state, action) => {
          state.saving = false;

          state.error =
            (action.payload as string) ||
            "Failed to save bank details";
        }
      );

    /* =====================================================
       UPLOAD DOCUMENT
    ===================================================== */

    builder.addCase(
      uploadProfileDocument.pending,
      (state) => {
        state.error = null;
      }
    );

    builder.addCase(
      uploadProfileDocument.fulfilled,
      (state, action) => {
        state.uploadedDocs[
          action.payload.documentId
        ] = action.payload.fileName;
      }
    );

    builder.addCase(
      uploadProfileDocument.rejected,
      (state, action) => {
        state.error =
          (action.payload as string) ||
          "Failed to upload document";
      }
    );

    /* =====================================================
       DELETE DOCUMENT
    ===================================================== */

    builder.addCase(
      deleteProfileDocument.fulfilled,
      (state, action) => {
        delete state.uploadedDocs[
          action.payload
        ];
      }
    );

    builder.addCase(
      deleteProfileDocument.rejected,
      (state, action) => {
        state.error =
          (action.payload as string) ||
          "Failed to remove document";
      }
    );
  },
});

/* =========================================================
   ACTIONS
========================================================= */

export const {
  setField,
  setEntity,
  setDocumentUploaded,
  removeDocumentUploaded,
  clearProfile,
} = profileSlice.actions;

/* =========================================================
   REDUCER
========================================================= */

export default profileSlice.reducer;