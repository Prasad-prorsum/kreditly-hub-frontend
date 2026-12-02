export type Step =
  | "details"
  | "validating"
  | "lenders"
  | "documents"
  | "incomplete"
  | "success";

export interface Lender {
  id: string;
  name: string;
  rate: string;
  minAmount: number;
  maxAmount: number;
  processingFee: string;
  tenure: string;
}

export interface RequiredDocument {
  id: string;
  documentType: string;
  label: string;
  hint?: string;
  required: boolean;
}

export interface ProfileDocument {
  id: string;
  documentType: string;
  label?: string;
  fileName: string;
  fileUrl?: string;
  status?: string;
}

export interface ApplicationDocument {
  documentId: string;
  documentType: string;
  fileName: string;
  source: "profile" | "application";
}