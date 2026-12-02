
import { Profile } from "@/AxiosService/Apiservice";
import { ProfileService } from "@/AxiosService/services";
import { getStoredUserId } from "@/Store/storage";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

export interface CompletionSection {
  status: string;
}

export interface ProfileCompletionData {
  percentage: number;
  basicInfo: CompletionSection;
  kyc: CompletionSection;
  financial: CompletionSection;
  // bankDetails: CompletionSection;
  documents: CompletionSection;
  verification?: CompletionSection;
}

export interface ProfileVerificationData {
  userId: string;
  verificationStatus: string;
  isVerified: boolean;
  reason?: string | null;
  reasonCodes?: string[];
  warnings?: string[];
  verifiedAt?: string | null;
  documents?: any[];
  checks?: any[];
  summary?: {
    matched: number;
    mismatched: number;
    notAvailable: number;
    total: number;
  };
  classification?: {
    documents: number;
    uploaded: number;
    typeOk: number;
    needsReview: number;
  };
  ai?: {
    enabled: boolean;
    calls: number;
    cacheHits: number;
    errors: number;
    skipped: number;
  };
}

export function useProfileCompletion(userId?: string) {
  const [completion, setCompletion] =
    useState<ProfileCompletionData | null>(null);

  const [verification, setVerification] =
    useState<ProfileVerificationData | null>(null);

  const [loading, setLoading] = useState(false);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeUserId = userId || getStoredUserId();

  // FETCH PROFILE COMPLETION
  const fetchCompletion = useCallback(async () => {
    if (!activeUserId) {
      setCompletion(null);
      return null;
    }

    try {
      setLoading(true);
      setError(null);

      const response: any =
        await Profile.getProfileCompletion(activeUserId);

      const data = response?.data?.data ?? response?.data ?? response;

      console.log("Profile completion response:", data);

      if (
        data &&
        (typeof data.percentage === "number" || data.basicInfo)
      ) {
        setCompletion(data);
        return data;
      }

      setCompletion(null);
      return null;
    } catch (err) {
      console.error("Failed to fetch profile completion:", err);
      setError("Unable to fetch profile completion");
      return null;
    } finally {
      setLoading(false);
    }
  }, [activeUserId]);

  // GET PROFILE VERIFICATION RESULT
  const fetchVerification = useCallback(async () => {
    if (!activeUserId) {
      setVerification(null);
      return null;
    }

    try {
      setVerificationLoading(true);

      const response: any =
        // await ProfileService.getProfileVerificationResult(activeUserId);
        await ProfileService.getVerificationStatus(activeUserId);


      console.log("Profile verification result:", response);

      const data = response?.data?.data ?? response?.data ?? response;

      if (data?.userId) {
        setVerification(data as ProfileVerificationData);
        return data as ProfileVerificationData;
      }

      return null;
    } catch (err) {
      console.error("Failed to fetch profile verification:", err);
      return null;
    } finally {
      setVerificationLoading(false);
    }
  }, [activeUserId]);

  // START PROFILE VERIFICATION AND POLL RESULT
  const submitVerification = useCallback(async (rerun: boolean = false) => {
    if (!activeUserId) return null;

    try {
      setVerificationLoading(true);

      // STEP 1: Start verification
      const startResponse: any =
        await ProfileService.startProfileVerification(
          activeUserId,
          rerun
        );

      console.log("Start profile verification response:", startResponse);

      const startData =
        startResponse?.data?.data ??
        startResponse?.data ??
        startResponse;

      // API may directly return the saved/completed result
      if (startData?.verificationStatus) {
        setVerification(startData as ProfileVerificationData);

        const isTerminal =
          startData.verificationStatus !== "QUEUED" &&
          startData.verificationStatus !== "PROCESSING" &&
          startData.verificationStatus !== "RUNNING";

        if (isTerminal) {
          return startData as ProfileVerificationData;
        }
      }

      // STEP 2: Poll every 5 seconds
      const maxAttempts = 60;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 5000));

        const response: any =
          await ProfileService.getProfileVerificationResult(activeUserId);

        console.log("Verification polling response:", response);

        const data =
          response?.data?.data ??
          response?.data ??
          response;

        if (data?.userId) {
          setVerification(data as ProfileVerificationData);

          const terminalStatuses = [
            "VERIFIED",
            "REJECTED",
            "FAILED",
            "NOT_VERIFIED",
            "UNDER_REVIEW",
          ];

          if (terminalStatuses.includes(data.verificationStatus)) {
            return data as ProfileVerificationData;
          }
        }
      }

      console.warn("Profile verification polling timed out");
      return null;

    } catch (err) {
      console.error("Failed to submit profile verification:", err);
      return null;
    } finally {
      setVerificationLoading(false);
    }
  }, [activeUserId]);

  // INITIAL FETCH
  useEffect(() => {
    void fetchCompletion();
    void fetchVerification();
  }, [fetchCompletion, fetchVerification]);

  return {
    completion,
    verification,
    loading,
    verificationLoading,
    error,
    refreshCompletion: fetchCompletion,
    refreshVerification: fetchVerification,
    submitVerification,
  };
}
