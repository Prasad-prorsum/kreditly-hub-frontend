import { useRef, useState } from "react";
import {
  FileText,
  Upload,
  FileUp,
  X,
  Check,
  AlertCircle,
} from "lucide-react";
 
import {
  Card,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";
 
import { Button } from "@/components/ui/button";
import { currency } from "@/StaticData/static-data";
 
import type {
  ApplicationDocument,
  RequiredDocument,
} from "./types";
 
interface RequiredDocumentsProps {
  requiredDocuments: RequiredDocument[];
  applicationDocuments: ApplicationDocument[];
  missingDocuments: RequiredDocument[];
 
  amount: number;
  tenure: number;
  purpose: string;
  // selectedLenders: string[];
 
  busy: boolean;
  error: string;
 
  onUpload: (
    document: RequiredDocument,
    file: File
  ) => void;
 
  onRemove: (documentType: string) => void;
 
  onBack: () => void;
  onSubmit: () => void;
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
 
export function RequiredDocuments({
  requiredDocuments,
  applicationDocuments,
  missingDocuments,
  amount,
  tenure,
  purpose,
  // selectedLenders,
  busy,
  error,
  onUpload,
  onRemove,
  onBack,
  onSubmit,
}: RequiredDocumentsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
 
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");
 
  // Document count
  const totalRequiredDocuments = requiredDocuments.length;
 
  const uploadedCount = applicationDocuments.length;

  const allDocumentsAvailable =
    totalRequiredDocuments > 0 &&
    uploadedCount >= totalRequiredDocuments;
 
  // Handle file uploads
  const handleFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
 
    if (incoming.length === 0) return;
 
    setUploadError("");
 
    const validFiles = incoming.filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      return ALLOWED_EXTENSIONS.has(extension ?? "");
    });
 
    if (validFiles.length !== incoming.length) {
      setUploadError(
        "Only PDF, PNG, JPG, JPEG, DOC and DOCX files are allowed."
      );
    }
 
    if (requiredDocuments.length === 0) return;
 
    validFiles.forEach((file, index) => {
      const document =
        requiredDocuments[index % requiredDocuments.length];
 
      if (document) {
        onUpload(document, file);
      }
    });
  };
 
  return (
    <div>
      <PageHeader
        title="Required documents"
        subtitle="Upload all documents required for your loan application."
      />
 
      <div className="grid gap-4 lg:grid-cols-3">
 
        {/* DOCUMENT UPLOAD SECTION */}
 
        <Card className="p-6 lg:col-span-2">
 
          {/* Required Documents */}
 
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-semibold text-foreground">
              Required Documents
            </h3>
 
            <div className="flex flex-wrap gap-2">
              {requiredDocuments.map((document) => {
                const uploaded = applicationDocuments.some(
  (uploaded) =>
    uploaded.documentType === document.documentType
);
 
                return (
                  <div
                    key={document.documentType}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium ${
                      uploaded
                        ? "border-border bg-background text-muted-foreground"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {uploaded ? (
                      <FileText className="h-3.5 w-3.5" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
 
                    <span>{document.documentName}</span>
 
                    {document.required && (
                      <span className="text-red-500">*</span>
                    )}
                  </div>
                );
              })}
            </div>
 
            <p className="mt-3 text-xs text-muted-foreground">
              {uploadedCount} of {totalRequiredDocuments} documents uploaded
            </p>
          </div>
 
          {/* Drag and Drop */}
 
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
 
              if (!busy) {
                handleFiles(event.dataTransfer.files);
              }
            }}
            className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              dragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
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
 
                event.target.value = "";
              }}
            />
 
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Choose Documents
            </Button>
          </div>
 
          {/* Upload Errors */}
 
          {(uploadError || error) && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{uploadError || error}</span>
            </div>
          )}
 
          
{/* Uploaded Documents */}

<div className="mt-6 space-y-3">
  <h3 className="text-sm font-semibold text-foreground">
    Review Documents
  </h3>

  <div className="flex flex-wrap gap-2">
    {applicationDocuments.map((uploadedDocument) => (
      <div
        key={uploadedDocument.documentId}
        className="inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-800"
      >
        <FileText className="h-4 w-4 shrink-0" />

        <span className="max-w-[220px] truncate">
          {uploadedDocument.fileName}
        </span>

        <button
          type="button"
          aria-label={`Remove ${uploadedDocument.fileName}`}
          disabled={busy}
          onClick={() => {
            console.log(
              "Delete document:",
              uploadedDocument.documentId
            );

            onRemove(uploadedDocument.documentId);
          }}
          className="relative z-50 shrink-0 cursor-pointer rounded-full p-1 hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    ))}

    {uploadedCount === 0 && (
      <p className="text-xs text-muted-foreground">
        No documents uploaded yet.
      </p>
    )}
  </div>
</div>


          {/* Missing Documents */}
 
          {missingDocuments.length > 0 && (
            <p className="mt-4 text-xs text-amber-700">
              Please upload:{" "}
              {missingDocuments
                .map((document) => document.label)
                .join(", ")}
            </p>
          )}
 
          {/* Actions */}
 
          <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={onBack}
            >
              Back
            </Button>
 
            <Button
              type="button"
              disabled={!allDocumentsAvailable || busy}
              onClick={onSubmit}
            >
              {busy ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </Card>
 
        {/* LOAN SUMMARY */}
 
        <Card className="h-fit p-6">
          <p className="text-sm font-semibold text-foreground">
            Loan Summary
          </p>
 
          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Amount" value={currency(amount)} />
 
            <Row label="Tenure" value={`${tenure} months`} />
 
            <Row label="Purpose" value={purpose} />
 
            {/* <Row
              label="Lenders"
              value={`${selectedLenders.length} / 5`}
            /> */}
 
            <Row
              label="Documents"
              value={`${uploadedCount} / ${totalRequiredDocuments}`}
            />
          </dl>
 
          <Pill
            tone={allDocumentsAvailable ? "success" : "info"}
            className="mt-4"
          >
            {allDocumentsAvailable
              ? "All documents uploaded"
              : "Documents pending"}
          </Pill>
        </Card>
      </div>
    </div>
  );
}
 
function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
 