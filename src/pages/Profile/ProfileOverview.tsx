import { AlertCircle, Check, Edit3, FileText, Loader2 } from "lucide-react";
import { Card, Pill } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import {
  fieldKey,
  fieldsFor,
  type SectionDef,
} from "@/StaticData/CommonData/profile";
import type { EntityType } from "@/StaticData/static-data";
import { useProfileData } from "@/Store/useProfileData";
import { useProfileCompletion } from "./useProfileCompletion";
import { ProfileForm } from "./ProfileForm";
import { useState } from "react";
import { ProfileService } from "@/AxiosService/services";
 
interface ProfileOverviewProps {
  role: string;
  sections: SectionDef[];
  documents: any[];
  userId?: string;
  onSwitchToWizard?: () => void;
}
 
export function ProfileOverview({
  role,
  sections,
  documents,
  userId,
  onSwitchToWizard,
 
}: ProfileOverviewProps) {
  const { verification, verificationLoading } = useProfileCompletion(userId);
 
  const { fields, entity, uploadedDocs, completion, saveSection,
    uploadDocument,
    removeDocument,
  } = useProfileData(userId);
 
  console.log(documents);
 
    // console.log(role,entity);
 
  const percentage = completion?.percentage ?? 0;
  const isComplete = percentage >= 100;
             {console.log("verification",verification)}

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Header */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-foreground">
              {role === "borrower" ? "Borrower" : "Lender"} Profile
            </p>
 
            <p className="mt-1 text-xs text-muted-foreground">
              Review and manage your profile information.
            </p>
            
          </div>
 
          {/* Status pills + Single Edit button at top */}
          <div className="flex flex-wrap items-center gap-3">
            {isComplete ? (
              <Pill tone="success">
                <Check className="mr-1 h-3 w-3" />
                Profile Complete
              </Pill>
            ) : (
              <Pill tone="warning">{percentage}% Complete</Pill>
            )}

 
            {verificationLoading ? (
              <Pill tone="warning">
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                Checking Verification...
              </Pill>
            ) : verification?.status === "VERIFIED" ? (
              <Pill tone="success">
                <Check className="mr-1 h-3 w-3" />
                Profile Verified
              </Pill>
            ) : verification?.status === "NOT_VERIFIED" ? (
              <Pill tone="warning">
                <AlertCircle className="mr-1 h-3 w-3" />
                Profile Not Verified
              </Pill>
            ) : verification?.status === "UNDER_REVIEW" ? (
              <Pill tone="warning">Profile Under Review</Pill>
            ) : (
              <Pill tone="warning">Verification Pending</Pill>
            )}


            
 
            {onSwitchToWizard && (

              




              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSwitchToWizard}
              >
                <Edit3 className="mr-2 h-3.5 w-3.5" />
                Edit
              </Button>
            )}
          </div>
        </div>
 
        {/* Verification reasons displayed at the bottom */}
        {!verificationLoading &&
          (verification?.reasons?.length || verification?.reason) && (
            <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-3">
              <p className="text-sm font-semibold text-destructive">
                Verification Issue
              </p>
 
              {verification.reasons?.length ? (
                verification.reasons.map((reason, index) => (
                  <p
                    key={index}
                    className="mt-1 text-sm text-muted-foreground"
                  >
                    {reason}
                  </p>
                ))
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  {verification.reason}
                </p>
              )}
            </div>
          )}
      </Card>
 
      {/* Sections */}
      {sections.map((section) => (
        <ProfileSectionCard
          key={section.id}
          section={section}
          entity={entity}
          fields={fields}
        />
      ))}
 
      {/* Documents */}
      <DocumentOverview
        role={role}
        entity={entity}
        documents={documents}
        uploadedDocs={uploadedDocs}
        onUpload={(id, file) => uploadDocument(id, file, role, entity)}
        onRemove={(id) => removeDocument(id)}
      />
 
    </div>
  );
}
 
function ProfileSectionCard({
  section,
  entity,
  fields,
}: {
  section: SectionDef;
  entity: EntityType;
  fields: Record<string, string>;
}) {
  const sectionFields = fieldsFor(section, entity);
 
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {section.label}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {section.description}
          </p>
        </div>
      </div>
 
      {/* Main Section Fields */}
<div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
  {sectionFields.map((field) => {
    const value =
      fields[fieldKey(section.id, field.id)] ??
      fields[field.id] ??
      "";

    return (
      <div
        key={field.id}
        className={field.type === "textarea" ? "sm:col-span-2" : ""}
      >
        <p className="text-xs text-muted-foreground">
          {field.label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-foreground">
          {value || "—"}
        </p>
      </div>
    );
  })}
</div>

{/* Additional Sections */}
{(section.sections ?? [])
  .filter((item) => !item.entity || item.entity === entity)
  .map((subSection) => {
    const isInvestorSection = subSection.entity === "organization";

    const investorNumbers = isInvestorSection
      ? [1, 2, 3].filter((number) => {
          const suffix = number === 1 ? "" : `_${number}`;

          return subSection.fields.some((field) => {
            const id = `${field.id}${suffix}`;

            return (
              fields[`investor.${id}`] ||
              fields[`kyc.${id}`] ||
              fields[id]
            );
          });
        })
      : [];

    // Hide investor section if no investor details exist
    if (isInvestorSection && investorNumbers.length === 0) {
      return null;
    }

    return (
      <div key={subSection.id} className="mt-6 border-t border-border pt-5">
        <h3 className="text-sm font-semibold text-foreground">
          INVESTORS
        </h3>

          

        {isInvestorSection ? (
          investorNumbers.map((number) => (
            <div
              key={number}
              className={`grid gap-x-6 gap-y-4 sm:grid-cols-2 ${
                number > 1 ? "mt-4 border-t border-border pt-4" : "mt-4"
              }`}
            >
              {subSection.fields.map((field) => {
                const suffix = number === 1 ? "" : `_${number}`;
                const id = `${field.id}${suffix}`;

                const value =
                  fields[`investor.${id}`] ??
                  fields[`kyc.${id}`] ??
                  fields[id] ??
                  "";

                return (
                  <div key={field.id}>
                    <p className="text-xs text-muted-foreground">
                      {field.label}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium text-foreground">
                      {value || "—"}
                    </p>
                  </div>
                );
              })}
            </div>
          ))
        ) : (
          <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {subSection.fields.map((field) => {
              const value =
                fields[fieldKey(section.id, field.id)] ??
                fields[field.id] ??
                "";

              return (
                <div key={field.id}>
                  <p className="text-xs text-muted-foreground">{field.label}</p>

                  <p className="mt-1 break-words text-sm font-medium text-foreground">
                    {value || "—"}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  })}
    </Card>
  );
}
 
function DocumentOverview({
  role,
  entity,
  documents,
  uploadedDocs,
  onUpload,
  onRemove,
}: {
  role?: string;
  entity?: EntityType;
  documents: any[];
  uploadedDocs: Record<string, string | boolean>;
  onUpload: (id: string, file: File) => Promise<any> | void;
  onRemove: (id: string) => Promise<any> | void;
}) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
 
  const handleUpload = async (id: string, file: File) => {
    try {
      setUploadingId(id);
      setDocError(null);
      await onUpload(id, file);
    } catch (err: any) {
      console.error("Upload error:", err);
      setDocError(err?.message || "Failed to upload document.");
    } finally {
      setUploadingId(null);
    }
  };
 
  const handleRemove = async (id: string) => {
    try {
      setRemovingId(id);
      setDocError(null);
      await onRemove(id);
    } catch (err: any) {
      console.error("Remove error:", err);
      setDocError(err?.message || "Failed to remove document.");
    } finally {
      setRemovingId(null);
    }
  };
 
//   return (
//   <Card className="p-6">
//     <div className="flex items-center gap-2">
//       <FileText className="h-4 w-4 text-primary" />
 
//       <div>
//         <p className="text-sm font-semibold text-foreground">
//           Documents
//         </p>
//         <p className="mt-1 text-xs text-muted-foreground">
//           Documents associated with your profile.
//         </p>
//       </div>
//     </div>
 
//     {docError && (
//       <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
//         <AlertCircle className="h-4 w-4 shrink-0" />
//         <span>{docError}</span>
//       </div>
//     )}
 
//     <div className="mt-4 flex flex-wrap items-center gap-2">
//       {Object.entries(uploadedDocs ?? {}).map(([id, value]) => {
//         const fileName =
//           typeof value === "string"
//             ? value
//             : value
//               ? "Uploaded"
//               : "";
 
//         if (!fileName) return null;
 
//         return (
//           <div
//             key={id}
//             title={fileName}
//             className="inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-800"
//           >
//             <FileText className="h-4 w-4 shrink-0" />
 
//             <span className="max-w-[220px] truncate">
//               {fileName}
//             </span>
//           </div>
//         );
//       })}
 
//       {Object.values(uploadedDocs ?? {}).every(
//         (value) => !value
//       ) && (
//         <p className="text-xs text-muted-foreground">
//           No documents uploaded yet.
//         </p>
//       )}
//     </div>
//   </Card>
// );
//   return (
//     <Card className="p-6">
//       <div className="flex items-center justify-between gap-3">
//         <div className="flex items-center gap-2">
//           <FileText className="h-4 w-4 text-primary" />
//           <div>
//             <p className="text-sm font-semibold text-foreground">Documents</p>
//             <p className="mt-1 text-xs text-muted-foreground">
//               Manage documents associated with your profile.
//             </p>
//           </div>
//         </div>
//       </div>
 
//       {docError && (
//         <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
//           <AlertCircle className="h-4 w-4 shrink-0" />
//           <span>{docError}</span>
//         </div>
//       )}
 
//       <div className="mt-4 space-y-2">
//         {documents.map((document) => {
//           const fileName = uploadedDocs[document.id];
//           const isUploading = uploadingId === document.id;
//           const isRemoving = removingId === document.id;
         
 
 
//          {console.log ('uploaded documents====>',uploadedDocs)};
//           return (
           
//             <div
//               key={document.id}
//               className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3"
//             >
//               <div
//                 className={[
//                   "grid h-7 w-7 shrink-0 place-items-center rounded-md",
//                   fileName
//                     ? "bg-success text-success-foreground"
//                     : "bg-muted text-muted-foreground",
//                 ].join(" ")}
//               >
//                 {isUploading ? (
//                   <Loader2 className="h-4 w-4 animate-spin" />
//                 ) : fileName ? (
//                   <FileText className="h-4 w-4" />
//                 ) : (
//                   <FileText className="h-4 w-4" />
//                 )}
//               </div>
 
//               <div className="min-w-0 flex-1">
//                 {/* <p className="text-sm font-medium text-foreground">
//                   {document.label}
//                 </p> */}
 
//                 <p className="mt-0.5 text-xs text-muted-foreground">
//                   {typeof fileName === "string"
//                     ? fileName
//                     : fileName
//                       ? "Uploaded"
//                       : "Not uploaded"}
//                 </p>
//               </div>
// {/*  
//               <label className="inline-flex cursor-pointer items-center rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted">
//                 {isUploading ? (
//                   <>
//                     <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
//                     Uploading...
//                   </>
//                 ) : fileName ? (
//                   "Replace"
//                 ) : (
//                   "Upload"
//                 )}
 
//                 <input
//                   type="file"
//                   className="sr-only"
//                   disabled={isUploading}
//                   accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
//                   onChange={(event) => {
//                     const file = event.target.files?.[0];
//                     if (file) handleUpload(document.id, file);
//                     event.target.value = "";
//                   }}
//                 />
//               </label> */}
 
//               {/* {fileName && (
//                 <Button
//                   type="button"
//                   variant="ghost"
//                   size="sm"
//                   disabled={isRemoving}
//                   onClick={() => handleRemove(document.id)}
//                 >
//                   {isRemoving ? (
//                     <Loader2 className="h-3.5 w-3.5 animate-spin" />
//                   ) : (
//                     "Remove"
//                   )}
//                 </Button>
//               )} */}
//             </div>
//           );
//         })}
//       </div>
//     </Card>
//   );
 }
 
 
export default ProfileOverview;