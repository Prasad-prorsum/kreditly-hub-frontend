import { useEffect, useState } from "react";
import { useSession } from "@/Store/session";
import {
  documentsFor,
  sectionsForRole,
} from "@/StaticData/CommonData/profile";
import { PageHeader } from "@/CoreComponents/primitives";
import { useProfileData } from "@/Store/useProfileData";
import { useAppSelector } from "@/Store/hooks";
import { ProfileWizard } from "./ProfileWizard";
import { ProfileOverview } from "./ProfileOverview";
import { ProfileService } from "@/AxiosService/services";
import { useProfileCompletion } from "./useProfileCompletion";
 
 interface ApiRequiredDocument {
  id?: number | string;
  documentId?: number | string;
  documentCode?: string;
  documentName?: string;
  name?: string;
  role?: string;
  entityType?: string;
  required?: boolean | number | string;
  profileCategory?: string;
  profileValue?: string;
  
}


interface DocumentDefinition {
  id: string;
  label: string;
  required: boolean;
}
 
 
export function ProfilePage() {
  const { session, role: activeRole, roles, userId } = useSession();
 
 
 
const [apiDocuments, setApiDocuments] = useState<DocumentDefinition[]>([]);
const [documentsLoading, setDocumentsLoading] = useState(false);
const [documentsError, setDocumentsError] = useState("");
 const { verification, verificationLoading } = useProfileCompletion(userId);
  const profileStatus = verification?.status||"";
 
  useEffect(() => {
    document.title = "Profile — Kreditly";
  }, []);
 
 
 
  const role = activeRole || session?.activeRole || "borrower";
 
  const {
    entity,
    completion,
    initialized,
    refreshCompletion,
    reloadProfile,
  } = useProfileData(userId);
 
 
  // Read completion directly from Redux — this is already loaded by AppLayout
  // so on navigation the value is available synchronously before first paint.
  const reduxPercentage = useAppSelector(
    (state) => state.profile.completion?.percentage ?? 0
  );
 
  // Profile is considered complete when 100% is confirmed in Redux.
  const occupation = useAppSelector(
  (state) => state.profile?.fields?.occupation
);
 
const occupationKey = occupation
  ?.trim()
  .toUpperCase()
  .replace(/\s+/g, "_");
  // Profile is considered complete when 100% is confirmed in Redux.
  const isComplete = reduxPercentage === 100;
 
 
  // Allow manually overriding to wizard (e.g. user clicks "Edit Profile").
  // Default: show overview if complete, wizard otherwise.
  const [forceWizard, setForceWizard] = useState(false);
 
  const showOverview = isComplete && !forceWizard;
 
  const sections = sectionsForRole(role);
 
  const documents = apiDocuments;
 
  console.log("------",documents);
   
const profileCategory = "OCCUPATION_CATEGORIES";
const profileValue = occupationKey;
 

useEffect(() => {
  let cancelled = false;

  const fetchRequiredDocuments = async () => {
    setDocumentsLoading(true);
    setDocumentsError("");

    const roleType =
      String(role).toUpperCase() === "LENDER"
        ? "LENDER"
        : "BORROWER";

    const entityTypeValue =
      String(entity).toUpperCase() === "ORGANIZATION"
        ? "ORGANIZATION"
        : "INDIVIDUAL";

    const params = {
      role: roleType,
      entityType: entityTypeValue,
      ...(profileValue && { profileCategory }),
      ...(profileValue && { profileValue }),
    };

    console.log("Required documents request:", params);

    try {
      const response =
        await ProfileService.getRequiredDocuments(params);

      console.log("Required documents response:", response);

      const firstPayload = response?.data ?? response;
      const payload = firstPayload?.data ?? firstPayload;

      const documentList =
        Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.documents)
            ? payload.documents
            : Array.isArray(payload?.requiredDocuments)
              ? payload.requiredDocuments
              : [];

      const mappedDocuments = documentList
        .filter(
          (item: ApiRequiredDocument) =>
            item.id != null || item.documentId != null
        )
        .map((item: ApiRequiredDocument) => ({
          id: String(item.id ?? item.documentId),
          label:
            item.documentName ??
            item.name ??
            "Unnamed document",
          required:
            item.required === true ||
            item.required === 1 ||
            (typeof item.required === "string" &&
              ["true", "1"].includes(item.required.toLowerCase())),
        }));

      if (!cancelled) {
        setApiDocuments(mappedDocuments);
        console.log("Mapped documents:", mappedDocuments);
      }
    } catch (error) {
      console.error("Required documents API failed:", error);

      if (!cancelled) {
        setApiDocuments([]);
        setDocumentsError(
          "Unable to load required documents. Please retry."
        );
      }
    } finally {
      if (!cancelled) {
        setDocumentsLoading(false);
      }
    }
  };

  fetchRequiredDocuments();

  return () => {
    cancelled = true;
  };
}, [role, entity, profileCategory, profileValue]);

 
 
  const handleComplete = async () => {
    setForceWizard(false);
    await refreshCompletion();
    await reloadProfile();
  };
 
  return (
    <div>
      <PageHeader
        title={
          role === "borrower"
            ? "Borrower profile"
            : "Lender profile"
        }
        subtitle={
          showOverview
            ? "Review and manage your profile information."
            : "Complete each step to finish your profile."
        }
      />
 
      {!showOverview ? (
        <ProfileWizard
          role={role}
          sections={sections}
          documents={documents}
          userId={userId}
          onComplete={handleComplete}
          onCancel={() => setForceWizard(false)}
          isEditing={forceWizard}
           profileStatus={profileStatus}
        />
      ) : (
        <ProfileOverview
          role={role}
          sections={sections}
          documents={documents}
          userId={userId}
          onSwitchToWizard={() => setForceWizard(true)}
        />
      )}
    </div>
  );
}
 
export default ProfilePage;
 