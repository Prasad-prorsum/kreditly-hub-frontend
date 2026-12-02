// DocumentUploader.tsx
 
import { useEffect, useRef, useState } from "react";
import {
  Check,
  FileText,
  Loader2,
  Upload,
  X,
  AlertCircle,
  FileUp,
} from "lucide-react";
 
import { Button } from "@/components/ui/button";
import { Card } from "@/CoreComponents/primitives";
import { cn } from "@/Styles/utils";
import type { EntityType } from "@/StaticData/static-data";
 
export interface DocumentDefinition {
  id: string;
  label: string;
  hint?: string;
  roles?: string[];
  entity?: EntityType[];
  required?: boolean;
}
 
export interface DocumentUploaderProps {
  role?: string;
  entity?: EntityType;
  documents: DocumentDefinition[];
  uploadedDocs: Record<string, string | boolean>;
  selectedFiles?: Record<string, File>;
 
  onEntitySelect?: (entity: EntityType) => void;
  onUpload?: (id: string, file: File) => Promise<void> | void;
  onRemove?: (id: string) => Promise<void> | void;
  onBack?: () => void;
  onContinue?: () => void;
 
  // Submit all selected documents through one parent API handler.
  onSubmitDocuments?: (
    files: Record<string, File>,
  ) => Promise<void>;
}
 
const ACCEPTED_TYPES = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".doc",
  ".docx",
].join(",");
 
const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "doc",
  "docx",
]);
 
 
const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");
 
export function DocumentUploader({
  documents,
  uploadedDocs,
  selectedFiles = {},
  onUpload,
  onRemove,
  onBack,
  onContinue,
  onSubmitDocuments,
}: DocumentUploaderProps) {
  const [files, setFiles] =
    useState<Record<string, File>>(selectedFiles);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
 
  /*
  |--------------------------------------------------------------------------
  | Keep parent-provided selections synchronized.
  | Parent state is the source of truth for selected files.
  |--------------------------------------------------------------------------
  */
  useEffect(() => {
  setFiles((previous) => ({
    ...previous,
    ...selectedFiles,
  }));
}, [selectedFiles]);
 
  /*
  |--------------------------------------------------------------------------
  | Uploaded Document Helpers
  |--------------------------------------------------------------------------
  */
 
  
const isUploaded = (id: string) => {
  const value = uploadedDocs?.[String(id)];
 
  return (
    value === true ||
    (typeof value === "string" &&
      value.trim().length > 0)
  );
};
 
const isComplete = (doc: DocumentDefinition) => {
  const id = String(doc.id);
 
  return (
    files[id] instanceof File ||
    selectedFiles[id] instanceof File ||
    isUploaded(id)
  );
};
 
const readyCount = documents.filter(isComplete).length;
const totalCount = documents.length;
 
console.log("Document count debug:", {
  requiredIds: documents.map((doc) => doc.id),
  localFileIds: Object.keys(files),
  parentFileIds: Object.keys(selectedFiles),
  uploadedDocumentIds: Object.keys(uploadedDocs ?? {}),
  readyCount,
  totalCount,
});
 
 
const selectedCount = Object.values(files).filter(
  (file) => typeof File !== "undefined" && file instanceof File
).length;
 
// Keep mandatory-document validation separate
const requiredDocuments = documents.filter(
  (doc) => doc.required === true
);
 
const missingDocuments = requiredDocuments.filter(
  (doc) => !isComplete(doc)
);
 
const allComplete =
  requiredDocuments.length > 0 && missingDocuments.length === 0;
 
  /*
  |--------------------------------------------------------------------------
  | Assign One File
  | Update local state and notify the parent immediately.
  |--------------------------------------------------------------------------
  */
  const assignFile = (
    documentId: string,
    file: File,
  ) => {
    setFiles((previous) => ({
      ...previous,
      [documentId]: file,
    }));
 
    onUpload?.(documentId, file);
 
    setErrorMsg(null);
    setSuccessMsg(null);
  };
 
  /*
  |--------------------------------------------------------------------------
  | Validate and Assign Multiple Files
  | Match filenames to document IDs/labels first.
  | Assign unmatched files to remaining available documents.
  | Every newly assigned file is passed to the parent.
  |--------------------------------------------------------------------------
  */
const handleFiles = (fileList: FileList | File[]) => {
  const incoming = Array.from(fileList);
 
  if (!incoming.length) return;
 
  const validFiles = incoming.filter((file) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
 
    return ALLOWED_EXTENSIONS.has(extension ?? "");
  });
 
  if (validFiles.length !== incoming.length) {
    setErrorMsg(
      "Some files were skipped. Use PDF, PNG, JPG, JPEG, DOC, or DOCX files."
    );
  } else {
    setErrorMsg(null);
  }
 
  if (!validFiles.length) return;
 
  const next = { ...files };
  const newlyAssigned: Record<string, File> = {};
 
  const availableDocuments = documents.filter(
    (doc) =>
      !isUploaded(doc.id) &&
      !(next[doc.id] instanceof File)
  );
 
  let documentIndex = 0;
 
  
validFiles.forEach((file) => {
  if (documentIndex < availableDocuments.length) {
    const documentId = availableDocuments[documentIndex].id;

    next[documentId] = file;
    newlyAssigned[documentId] = file;
    documentIndex++;
  } else {
    // Generate a unique ID for extra files
    const extraId = `extra_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 11)}`;

    next[extraId] = file;
    newlyAssigned[extraId] = file;
  }
});

  setFiles(next);
 
  // Send all selected files to the parent component.
  Object.entries(newlyAssigned).forEach(([id, file]) => {
    onUpload?.(id, file);
  });
 
  setSuccessMsg(null);
};
 
  /*
  |--------------------------------------------------------------------------
  | Remove a Newly Selected File
  |--------------------------------------------------------------------------
  */
//  const removeFile = async (id: string) => {
//   console.log("removeFile called:", id);

//   try {
//     setDeletingId(id);
//     setErrorMsg(null);
//     setSuccessMsg(null);

//     // Remove from uploader state
//     setFiles((previous) => {
//       const updated = { ...previous };
//       delete updated[id];
//       return updated;
//     });

//     // Remove from parent state
//     await onRemove?.(id);

//   } catch (error: unknown) {
//     console.error("Remove file error:", error);

//     const message =
//       error instanceof Error
//         ? error.message
//         : "Failed to remove document.";

//     setErrorMsg(message);
//   } finally {
//     setDeletingId(null);
//   }
// };
 
  /*
  |--------------------------------------------------------------------------
  | Optional Bulk Submission Handler
  | The current ProfileWizard performs the final submission.
  |--------------------------------------------------------------------------
  */
  // const handleSubmit = async () => {
  //   if (!allComplete || submitting) return;
 
  //   if (!onSubmitDocuments) {
  //     setErrorMsg(
  //       "Bulk submission is not connected yet. Please configure onSubmitDocuments.",
  //     );
  //     return;
  //   }
 
  //   try {
  //     setSubmitting(true);
  //     setErrorMsg(null);
  //     setSuccessMsg(null);
 
  //     // One callback submits the entire document collection.
  //     await onSubmitDocuments({ ...files });
 
  //     setSuccessMsg("Documents submitted successfully.");
  //   } catch (error: unknown) {
  //     const message =
  //       error instanceof Error
  //         ? error.message
  //         : "Document submission failed. Please try again.";
 
  //     setErrorMsg(message);
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };
 
  {console.log("-------",uploadedDocs)}
  return (
    <Card className="p-6">
      {/* <div className="mb-6">
        <h2 className="text-xl font-semibold">
          Upload Documents
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Select all required documents and submit them together.
        </p>
      </div> */}
 
      {/* Required document names are displayed at the top. */}
 
      <div className="mb-6">
        <h3 className="mb-3 text-sm font-semibold">
          Required Documents
        </h3>
 
        <div className="flex flex-wrap gap-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-2 text-xs",
                // isComplete(doc)
                //   ? "border-green-200 bg-green-50 text-green-800"
                //   : "border-border bg-background text-muted-foreground",
              )}
            >
              {/* {isComplete(doc) ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <FileText className="h-3.5 w-3.5" />
              )} */}
 
              <span>{doc.label}</span>
            </div>
          ))}
        </div>
 
        <p className="mt-3 text-xs text-muted-foreground">
          {readyCount} of{" "}
          {totalCount} required documents ready
        </p>
      </div>
 
      {/* One bulk drag-and-drop area. */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed p-8 text-center transition-colors",
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50",
        )}
      >
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-muted">
          <FileUp className="h-6 w-6 text-primary" />
        </div>
 
        <p className="font-medium text-foreground">
          Drag and drop your documents here
        </p>
 
        <p className="mt-1 text-sm text-muted-foreground">
          Or choose multiple files from your computer
        </p>
 
        <p className="mt-2 text-xs text-muted-foreground">
          PDF, PNG, JPG, JPEG, DOC, DOCX
        </p>
 
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={(event) => {
            if (event.target.files) {
              handleFiles(event.target.files);
            }
 
            // Allow selecting the same file again after removing it.
            event.target.value = "";
          }}
        />
 
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => inputRef.current?.click()}
          disabled={submitting}
        >
          <Upload className="mr-2 h-4 w-4" />
          Choose Documents
        </Button>
      </div>
 
      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
 
      {successMsg && (
        <p
          className="mt-4 text-sm text-green-700"
          role="status"
        >
          {successMsg}
        </p>
      )}
 
     
  {/* Review Documents */}
<div className="mt-6 space-y-3">
  <h3 className="text-sm font-semibold text-foreground">
    Review Documents
  </h3>
 
  <div className="flex flex-wrap items-center gap-2">
    {/* Newly selected files */}
    {Object.entries(files).map(([id, file]) => {
      if (!(file instanceof File)) return null;
 
      return (
        <div
          key={id}
          className="inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-800"
        >
          <FileText className="h-4 w-4 shrink-0" />

          <span className="max-w-[220px] truncate">{file.name}</span>
          <button
            type="button"
            aria-label={`Remove ${file.name}`}
            disabled={submitting || deletingId === id}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();

              console.log("DELETE BUTTON CLICKED:", id);
              void removeFile(id);
            }}
            className="relative z-50 pointer-events-auto shrink-0 cursor-pointer rounded-full p-1 text-green-700 transition-colors hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
          >
            {deletingId === id ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <X className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      );
    })}
 
    {/* Previously uploaded files restored from the backend */}
    {/* {Object.entries(uploadedDocs ?? {}).map(([id, value]) => {
      // A newly selected file for this document takes precedence.
      if (files[id] instanceof File) return null;
 
      const fileName =
        typeof value === "string" ? value : "";
 
      if (!fileName) return null;
 
      return (
        <div
          key={`uploaded-${id}`}
          className="inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-800"
        >
          <FileText className="h-4 w-4 shrink-0" />
 
          <span className="max-w-[220px] truncate">
            {fileName}
          </span>
        </div>
      );
    })} */}
  </div>
 
  {Object.values(files).every(
    (file) => !(file instanceof File)
  ) &&
    Object.keys(uploadedDocs ?? {}).length === 0 && (
      <p className="text-xs text-muted-foreground">
        No files selected yet.
      </p>
    )}
</div>
      {missingDocuments.length > 0 && (
        <p className="mt-4 text-xs text-amber-700">
          Please add:{" "}
          {missingDocuments
            .map((doc) => doc.label)
            .join(", ")}.
          {" "}The submit button will become available when all
          required documents are ready.
        </p>
      )}
 
      <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row">
        {onBack && (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={submitting}
          >
            Back
          </Button>
        )}
 
        {/* Final submission is handled by ProfileWizard. */}
        {/* <Button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!allComplete || submitting || !onSubmitDocuments}
          className="sm:ml-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting Documents...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Submit All Documents ({selectedCount})
            </>
          )}
        </Button> */}
      </div>
 
      {onContinue && (
        <div className="mt-3 flex justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onContinue}
            disabled={submitting || !allComplete}
          >
            Continue
          </Button>
        </div>
      )}
    </Card>
  );
}
 
export default DocumentUploader;
 