import { useMemo, useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { startAndPollProfileVerification } from "@/Store/Redux/Slice/profileSlice";

import { Card } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";

import {
  fieldKey,
  fieldsFor,
  type SectionDef,
} from "@/StaticData/CommonData/profile";


import type { EntityType } from "@/StaticData/static-data";
import { useProfileData } from "@/Store/useProfileData";
import { ProfileForm } from "./ProfileForm";
import { DocumentUploader } from "./DocumentUploader";

interface ProfileWizardProps {
  sections: SectionDef[];
  role: string;
  documents: any[];
  userId?: string;
  onComplete: () => void;
  onCancel?: () => void;
  isEditing?: boolean;
  profileStatus?: string;
}

export function ProfileWizard({
  sections,
  role,
  documents,
  userId,
  onComplete,
  onCancel,
  isEditing = false,
  profileStatus,
}: ProfileWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [documentsSubmitted, setDocumentsSubmitted] = useState(false);

  const submitLock = useRef(false);

  const [documentsUpdated, setDocumentsUpdated] = useState(false);
  // Component-local state to hold actual File objects without storing them in Redux
  const [documentFiles, setDocumentFiles] = useState<Record<string, File>>({});

  const {
    fields,
    entity,
    uploadedDocs,
    completion,
    loading,
    saving,
    setField,
    setEntity,
    saveSection,
    uploadDocument,
    removeDocument,
    refreshCompletion,
    submitProfile,
  } = useProfileData(userId);
  const isKycSubmitted =
  completion?.kyc?.status?.toLowerCase() === "completed" ||
  completion?.kyc?.status?.toLowerCase() === "submitted" ||
  completion?.kyc?.status?.toLowerCase() === "verified";

  /*
  |--------------------------------------------------------------------------
  | Steps
  |--------------------------------------------------------------------------
  */
  const totalSteps = sections.length + 1;
  const isDocumentStep = currentStep === sections.length;
  const currentSection = sections[currentStep];

  const [documentUploadInProgress, setDocumentUploadInProgress] =
  useState(false);

  /*
  |--------------------------------------------------------------------------
  | Current Section Fields
  |--------------------------------------------------------------------------
  */
  const currentSectionFields = useMemo(() => {
  if (!currentSection) return [];

  const mainFields = fieldsFor(currentSection, entity);

  const additionalFields = (currentSection.sections ?? [])
    .filter(
      (item) => !item.entity || item.entity === entity
    )
    .flatMap((item) => item.fields);

  return [...mainFields, ...additionalFields];
}, [currentSection, entity]);
  /*
  |--------------------------------------------------------------------------
  | Check Current Section Complete
  |--------------------------------------------------------------------------
  */
  const currentSectionComplete = useMemo(() => {
    if (!currentSection) return false;

    return currentSectionFields.every((field) => {
      const value =
        fields[fieldKey(currentSection.id, field.id)] ??
        fields[field.id] ??
        "";

      return value.trim().length > 0;
    });
  }, [currentSection, currentSectionFields, fields]);

  /*
  |--------------------------------------------------------------------------
  | Check Required Documents Complete
  | Only required documents (e.g. pan, aadhaar, bank_statement or doc.required)
  | are mandatory. Optional documents (selfie, salary_slips, itr) do not block.
  |--------------------------------------------------------------------------
  */
 const isMandatoryDocument = (document: any) => {
  const required =
    document.required === true ||
    String(document.required).toLowerCase() === "true";

  if (required) return true;

  const label = String(
    document.label ??
    document.name ??
    document.documentName ??
    ""
  )
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  return (
    label.includes("pan") ||
    label.includes("aadhaar") ||
    label.includes("aadhar") ||
    label.includes("bankstatement")
  );
};
 
const requiredDocuments = useMemo(
  () => documents,
  [documents]
);


console.log("ALL DOCUMENTS FROM API:", documents);

console.log(
  "REQUIRED DOCUMENTS:",
  requiredDocuments.map((doc) => ({
    id: doc.id ?? doc.documentId,
    name: doc.label ?? doc.name ?? doc.documentName,
    required: doc.required,
  }))
);


const isDocumentComplete = (document: any) => {
  const id = String(document.id ?? document.documentId);

  const selectedFile = documentFiles?.[id];

  const uploadedValue = uploadedDocs?.[id];

  const hasSelectedFile =
    typeof File !== "undefined" &&
    selectedFile instanceof File;

  const hasUploadedFile =
    uploadedValue === true ||
    (typeof uploadedValue === "string" &&
      uploadedValue.trim().length > 0);

  return hasSelectedFile || hasUploadedFile;
};

const missingDocuments = requiredDocuments.filter(
  (document) => !isDocumentComplete(document)
);

const documentsComplete =
  requiredDocuments.length > 0 && missingDocuments.length === 0;

const currentStepComplete = isDocumentStep
  ? documentsComplete
  : currentSectionComplete;


 const canSubmit =
  isDocumentStep &&
  !documentsSubmitted &&
  documentsComplete;

  console.log("SUBMIT VALIDATION:", {
  isDocumentStep,
  documentsSubmitted,
  requiredDocuments: requiredDocuments.map((doc) => ({
    id: String(doc.id ?? doc.documentId),
    label: doc.label,
    required: doc.required,
  })),
  documentFiles: Object.keys(documentFiles),
  uploadedDocs: uploadedDocs,
  missingDocuments: missingDocuments.map((doc) => ({
    id: String(doc.id ?? doc.documentId),
    label: doc.label,
  })),
  documentsComplete,
  canSubmit,

  
});
  /*
  |--------------------------------------------------------------------------
  | Next Step: Save via Redux Thunk -> Advance Step on Success
  |--------------------------------------------------------------------------
  */  const handleNext = async () => {
    if (!currentStepComplete || saving || submitting) return;
 
    setStepError(null);
    setShowErrorPopup(false);
 
 
    try {
      if (currentSection) {
        await saveSection(currentSection.id);
      }
 
      if (currentStep < totalSteps - 1) {
        setCurrentStep((step) => step + 1);
      }
    } catch (err: unknown) {
      console.error("Failed to save step:", err);
 
      const error = err as {
        message?: string;
        detail?: string;
      };
 
      const message =
        error?.message ||
        error?.detail ||
        "Failed to save this section. Please verify your inputs.";
 
      setStepError(message);
    }
  };
  /*
  |--------------------------------------------------------------------------
  | Previous Step
  |--------------------------------------------------------------------------
  */const handleBack = () => {
    if (saving || submitting) return;
 
    setStepError(null);
    setShowErrorPopup(false);
 
    if (currentStep > 0) {
      setCurrentStep((step) => step - 1);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Submit Profile with Selected File Objects
  |--------------------------------------------------------------------------
  */

const handleSubmit = async () => {
  if (!canSubmit || saving || submitting || submitLock.current) return;

    submitLock.current = true;

  setSubmitting(true);
  setStepError(null);
  setShowErrorPopup(false);
  setShowSuccessPopup(false);

  try {
    // Collect only valid File objects
    const filesToSubmit: Record<string, File> = {};

    Object.entries(documentFiles).forEach(([id, file]) => {
      if (file instanceof File) {
        filesToSubmit[id] = file;
      }
    });
 

    console.log("Submitting profile documents:", {
      userId,
      documentIds: Object.keys(filesToSubmit),
      files: Object.entries(filesToSubmit).map(
        ([id, file]) => ({
          id,
          name: file.name,
          size: file.size,
          type: file.type,
        })
      ),
    });

    const rerun = isEditing;

    // Submit only valid File objects
    const result = await submitProfile(filesToSubmit);

    await startAndPollProfileVerification(
  userId!,
  rerun,
  rerun && documentsUpdated
);


    console.log("Submit profile response:", result);
    setDocumentsUpdated(false);
    setDocumentsSubmitted(true);
    setShowSuccessPopup(true);

    // Refresh completion separately
    try {
  await refreshCompletion();

  // Return to Profile Overview after successful submission.
  onComplete();
} catch (refreshError) {
  console.error("Completion refresh failed:", refreshError);

  // Submission succeeded, so don't show a submission failure.
  onComplete();
}

  } catch (error: unknown) {
    console.error("Submit handler error:", error);

    const err = error as any;

    const message =
      err?.response?.data?.message ||
      err?.response?.data?.detail ||
      err?.message ||
      "Could not submit profile. Please try again.";

    setStepError(message);
    setShowErrorPopup(true);

  } finally {
      submitLock.current = false;

    setSubmitting(false);
  }
};

  const handleSuccessDone = () => {
    setShowSuccessPopup(false);
    onComplete();
  };

  return (
    <>
      <div className="mx-auto max-w-3xl">
        {/* Step Indicator */}
        <StepIndicator
          sections={sections}
          currentStep={currentStep}
          totalSteps={totalSteps}
          completion={completion}
        />

        {/* Error Banner */}
        {stepError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3.5 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{stepError}</span>
          </div>
        )}

        {/* Loading Initial State */}
        {loading && (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            <span>Loading profile data...</span>
          </div>
        )}

        {/* Step Content */}
        <div className="mt-6">
          {!isDocumentStep && currentSection && (
            <ProfileForm
              role={role}
              entity={entity}
              section={currentSection}
              fields={fields}
              onFieldChange={setField}
              onEntitySelect={
                currentSection.id === "entity" ? setEntity : undefined
              }
                isEditing={isEditing}
              profileStatus={profileStatus}
            />
          )}

          {isDocumentStep && (
            <DocumentUploader
              documents={documents}
              uploadedDocs={uploadedDocs}
              selectedFiles={documentFiles}
              onUpload={(documentId, file) => {
                // Keep the file in local state only.
                // Do not call uploadDocument() here.
                setDocumentFiles((prev) => ({
                  ...prev,
                  [String(documentId)]: file,
                }));
                  setDocumentsUpdated(true);

                setStepError(null);
                setShowErrorPopup(false);
              }}
              onRemove={(documentId) => {
                console.log("Parent remove called:", documentId);

                setDocumentFiles((prev) => {
                  const updated = { ...prev };
                  delete updated[String(documentId)];
                  return updated;
                });

                  setDocumentsUpdated(true);


                setStepError(null);
                setShowErrorPopup(false);
              }}
            />
          )}
        </div>
        {/* Navigation */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                // disabled={
                //   loading ||
                //   saving ||
                //   submitting ||
                //   (isDocumentStep && !canSubmit) ||
                //   (!isDocumentStep && !currentSectionComplete)
                // }
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}

            {isEditing && onCancel && (
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                disabled={saving || submitting}
              >
                Cancel
              </Button>
            )}
          </div>

          <div className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}
          </div>

          <Button
            type="button"
            onClick={isDocumentStep ? handleSubmit : handleNext}
            disabled={
              loading ||
              saving ||
              submitting ||
              documentUploadInProgress ||
              (isDocumentStep ? !canSubmit : !currentSectionComplete)
            }
          >
            {saving || submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {submitting ? "Submitting..." : "Saving..."}{" "}
              </>
            ) : isDocumentStep ? (
              <>
                Submit
                <Check className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        {/* Validation hint */}
        {!currentStepComplete && !saving && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {isDocumentStep
              ? "Please upload all required documents (PAN, Aadhaar, Bank Statement) before submitting."
              : "Please complete all required fields in this section to continue."}
          </p>
        )}
      </div>

      {/* Error Popup */}
      {showErrorPopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
                <AlertCircle className="h-7 w-7 text-destructive" />
              </div>

              <h2 className="mt-4 text-xl font-semibold text-foreground">
                Submission failed
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {stepError ||
                  "Could not submit your profile. Please try again."}
              </p>

              <Button
                type="button"
                className="mt-6 w-full"
                onClick={() => setShowErrorPopup(false)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Check className="h-7 w-7 text-primary" />
              </div>

              <h2 className="mt-4 text-xl font-semibold text-foreground">
                Profile completed successfully
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Your profile has been completed successfully and submitted for
                verification.
              </p>

              <Button
                type="button"
                className="mt-6 w-full"
                onClick={handleSuccessDone}
              >
                Done
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}

/*
|--------------------------------------------------------------------------
| Step Indicator
|--------------------------------------------------------------------------
*/
function StepIndicator({
  sections,
  currentStep,
  totalSteps,
  completion,
}: {
  sections: SectionDef[];
  currentStep: number;
  totalSteps: number;
  completion: any;
}) {
  const sectionStatusMap: Record<string, string | undefined> = {
    user: completion?.basicInfo?.status,
    entity: completion?.basicInfo?.status,
    kyc: completion?.kyc?.status,
    financial: completion?.financial?.status,
    // bank: completion?.bankDetails?.status,
    documents: completion?.documents?.status,
  };
  

  return (
    <Card className="p-4">
      <div className="flex items-center">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isCurrent = index === currentStep;
          const isDocuments = index === sections.length;
          const sectionKey = isDocuments ? "documents" : sections[index]?.id;
          const status = sectionStatusMap[sectionKey];
          const isCompleted =
            index < currentStep || status?.toLowerCase() === "completed";

          const label = isDocuments
            ? "Documents"
            : sections[index]?.label ?? "";

          return (
            <div
              key={`${label}-${index}`}
              className="flex min-w-0 flex-1 items-center"
            >
              <div className="flex min-w-0 flex-col items-center">
                <div
                  className={[
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors",
                    isCurrent
                      ? "border-accent bg-accent text-accent-foreground"
                      : isCompleted
                        ? "border-success bg-success text-success-foreground"
                        : "border-border bg-card text-muted-foreground",
                  ].join(" ")}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : isDocuments && isCurrent ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    index + 1
                  )}
                </div>

                <span
                  className={[
                    "mt-2 hidden max-w-24 truncate text-center text-[11px] sm:block",
                    isCurrent || isCompleted
                      ? "font-medium text-foreground"
                      : "text-muted-foreground",
                  ].join(" ")}
                >
                  {label}
                </span>
              </div>

              {index < totalSteps - 1 && (
                <div
                  className={[
                    "mx-2 h-0.5 flex-1",
                    isCompleted ? "bg-success" : "bg-border",
                  ].join(" ")}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-center text-xs text-muted-foreground sm:hidden">
        {currentStep === sections.length
          ? "Documents"
          : sections[currentStep]?.label}
      </div>
    </Card>
  );
}

export default ProfileWizard;