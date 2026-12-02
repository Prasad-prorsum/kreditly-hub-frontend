import { useCallback, useEffect } from "react";
import {
  fetchProfileData,
  fetchProfileCompletion,
  saveUserInformation,
  saveEntityDetails,
  saveKyc,
  saveFinancialInformation,
  saveBankDetails,
  uploadProfileDocument,
  deleteProfileDocument,
  submitProfileDocuments,
  setEntity,
  setField,
  type ProfileCompletionData,
} from "./Redux/Slice/profileSlice";
import { useAppDispatch, useAppSelector } from "./hooks";
import { getStoredUserId } from "./storage";

export function useProfileData(userId?: string) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.profile);

  const activeUserId = userId || profile.userId || getStoredUserId() || "";

  

  useEffect(() => {
  if (!activeUserId) return;
 
  // Reload when the state belongs to a different user,
  // or when this user's profile has not been initialized.
  if (
    profile.userId !== activeUserId ||
    !profile.initialized
  ) {
    dispatch(fetchProfileData(activeUserId));
  }
}, [
  activeUserId,
  profile.userId,
  profile.initialized,
  dispatch,
]);



const INVESTOR_FIELD_NAMES = [
  "investorFullName",
  "investorPan",
  "investorAadhaar",
  "investorPhone",
] as const;

const getInvestorValue = (
  fields: Record<string, string>,
  fieldName: string,
  investorNumber: number
): string => {
  const fieldId =
    investorNumber === 1
      ? fieldName
      : `${fieldName}_${investorNumber}`;

  return (
    fields[`investor.${fieldId}`] ??
    fields[`kyc.${fieldId}`] ??
    fields[fieldId] ??
    ""
  );
};

const buildInvestorsPayload = (
  fields: Record<string, string>
) => {
  // Find the highest investor number present in Redux.
  let maxInvestorNumber = 1;

  Object.keys(fields).forEach((key) => {
    const match = key.match(
      /^(?:(?:investor|kyc)\.)?(?:investorFullName|investorPan|investorAadhaar|investorPhone)_(\d+)$/
    );

    if (match) {
      maxInvestorNumber = Math.max(
        maxInvestorNumber,
        Number(match[1])
      );
    }
  });

  const investors = [];

  for (
    let investorNumber = 1;
    investorNumber <= maxInvestorNumber;
    investorNumber++
  ) {
    const investor = {
      investorFullName: getInvestorValue(
        fields,
        "investorFullName",
        investorNumber
      ),
      investorPan: getInvestorValue(
        fields,
        "investorPan",
        investorNumber
      ),
      investorAadhaar: getInvestorValue(
        fields,
        "investorAadhaar",
        investorNumber
      ),
      investorPhone: getInvestorValue(
        fields,
        "investorPhone",
        investorNumber
      ),
    };

    // Don't send completely empty investor records.
    const hasData = Object.values(investor).some(
      (value) => value.trim() !== ""
    );

    if (hasData) {
      investors.push(investor);
    }
  }

  return investors;
};

 
  const handleSetField = useCallback(
    (key: string, value: string) => {
      dispatch(setField({ key, value }));
    },
    [dispatch]
  );

  const handleSetEntity = useCallback(
    (value: "individual" | "organization") => {
      dispatch(setEntity(value));
    },
    [dispatch]
  );

  const saveSection = useCallback(
    async (sectionId: string, customFields?: Record<string, string>) => {
      if (!activeUserId) {
        throw new Error("No active user ID available");
      }

      const f = customFields || profile.fields;
      const entityType = profile.entity;

      if (sectionId === "user") {
        const payload = {
          fullName: f["user.fullName"] || f.fullName || "",
          email: f["user.email"] || f.email || "",
          phone: f["user.phone"] || f.phone || "",
          dob: f["user.dob"] || f.dob || "",
          incorporationDate: f["user.incorporationDate"] || f.incorporationDate || "",
          address: f["user.address"] || f.address || "",
        };
        const result = await dispatch(
          saveUserInformation({ userId: activeUserId, payload })
        ).unwrap();
        return result;
      }

      if (sectionId === "entity") {
        const payload = {
          entity: entityType,
          occupation: f["entity.occupation"] || f.occupation || "",
          orgName: f["entity.orgName"] || f.orgName || "",
          orgType: f["entity.orgType"] || f.orgType || "",
          cin: f["entity.cin"] || f.cin || "",
        };
        const result = await dispatch(
          saveEntityDetails({ userId: activeUserId, payload })
        ).unwrap();
        return result;
      }


if (sectionId === "kyc") {
  const payload: Record<string, any> = {
    pan: f["kyc.pan"] || f.pan || "",
    aadhaar: f["kyc.aadhaar"] || f.aadhaar || "",
    gst: f["kyc.gst"] || f.gst || "",
  };

  if (entityType === "organization") {
    // Collect all investors (maximum 3)
    payload.investors = buildInvestorsPayload(f);
  }

  console.log("INVESTOR FIELD VALUES:", 
    Object.keys(f)
      .filter((key) => key.toLowerCase().includes("investor"))
      .reduce((result, key) => {
        result[key] = f[key];
        return result;
      }, {} as Record<string, string>)
  );

  console.log("FINAL KYC PAYLOAD:", payload);

  const result = await dispatch(
    saveKyc({
      userId: activeUserId,
      payload,
    })
  ).unwrap();

  return result;
}

      if (sectionId === "financial") {
        const payload = {
          monthlyIncome: Number(f["financial.monthlyIncome"] || f.monthlyIncome || 0),
          employer: f["financial.employer"] || f.employer || "",
          existingEmi: Number(f["financial.existingEmi"] || f.existingEmi || 0),
          loanPurpose: f["financial.loanPurpose"] || f.loanPurpose || "",
        };
        const result = await dispatch(
          saveFinancialInformation({ userId: activeUserId, payload })
        ).unwrap();
        return result;
      }

      if (sectionId === "bank") {
        const payload = {
          accountHolder: f["bank.accountHolder"] || f.accountHolder || "",
          accountNumber: f["bank.accountNumber"] || f.accountNumber || "",
          ifsc: f["bank.ifsc"] || f.ifsc || "",
          bankName: f["bank.bankName"] || f.bankName || "",
        };
        const result = await dispatch(
          saveBankDetails({ userId: activeUserId, payload })
        ).unwrap();
        return result;
      }

      return null;
    },
    [activeUserId, profile.fields, profile.entity, dispatch]
  );

  const uploadDocument = useCallback(
    async (
      documentId: string,
      file: File,
      role?: string,
      entity?: string
    ) => {
      if (!activeUserId) throw new Error("No active user ID");
      return await dispatch(
        uploadProfileDocument({
          userId: activeUserId,
          documentId,
          file,
          role,
          entity: entity || profile.entity,
        })
      ).unwrap();
    },
    [activeUserId, profile.entity, dispatch]
  );

  const removeDocument = useCallback(
    async (documentId: string) => {
      if (!activeUserId) throw new Error("No active user ID");
      return await dispatch(
        deleteProfileDocument({
          userId: activeUserId,
          documentId,
        })
      ).unwrap();
    },
    [activeUserId, dispatch]
  );

  const submitProfile = useCallback(
    async (documentFiles: Record<string, File>) => {
      if (!activeUserId) throw new Error("No active user ID");
      return await dispatch(
        submitProfileDocuments({
          userId: activeUserId,
          documentFiles,
        })
      ).unwrap();
    },
    [activeUserId, dispatch]
  );

  const refreshCompletion = useCallback(async () => {
    if (!activeUserId) return null;
    return await dispatch(fetchProfileCompletion(activeUserId)).unwrap();
  }, [activeUserId, dispatch]);

  const reloadProfile = useCallback(async () => {
    if (!activeUserId) return null;
    return await dispatch(fetchProfileData(activeUserId)).unwrap();
  }, [activeUserId, dispatch]);

  return {
    profile,
    userId: activeUserId,
    fields: profile.fields,
    entity: profile.entity,
    uploadedDocs: profile.uploadedDocs,
    completion: profile.completion as ProfileCompletionData | null,
    loading: profile.loading,
    saving: profile.saving,
    error: profile.error,
    initialized: profile.initialized,

    setField: handleSetField,
    setEntity: handleSetEntity,
    saveSection,
    uploadDocument,
    removeDocument,
    submitProfile,
    refreshCompletion,
    reloadProfile,
  };
}

export default useProfileData;