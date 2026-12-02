/**
 * Unified API Response and Request Types
 */
export interface ApiResponse<T = any> {
  status: boolean;
  message: string;
  data?: T;
}

export interface AuthLoginRequest {
  email?: string;
  phone?: string;
  password?: string;
  otp?: string;
}

export interface AuthRegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password?: string;
  role?: "borrower" | "lender";
}

export interface VerifyOtpRequest {
  phone?: string;
  email?: string;
  otp: string;
  purpose?: string;
}

export interface SendOtpRequest {
  phone?: string;
  email?: string;
  purpose?: string;
}

export interface SupportTicketCreateRequest {
  subject: string;
  description: string;
  category?: string;
  priority?: string;
}

export interface TransactionQueryParams {
  userId?: string;
  role?: "borrower" | "lender" | "all";
  status?: "completed" | "pending" | "failed" | string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  size?: number;
  search?: string;
}


export interface RepaymentQueryParams {
  userId?: string;
  status?: "Upcoming" | "Paid" | "Overdue" | string;
  loanId?: string;
  fromDate?: string;
toDate?: string;
page?: number;
size?: number;
}

export interface PaymentCheckRequest {
  loanNumber: string;
  mobileNumber: string;
  amount: number;
}

export interface PaymentExecuteRequest {
  loanNumber: string;
  mobileNumber: string;
  amount: number;
  paymentMethod: string;
}

export interface MatchedLendersRequest {
  UserId?: string;
  userId?: string;
  amount: number;
  tenure?: number;
  purpose?: string;
}

export interface SubmitLoanApplicationRequest {
  UserId?: string;
  userId?: string;
  amount: number;
  tenure: number;
  purpose: string;
  lenders?: string[];
  documents?: any[];
  [key: string]: any;
}

export interface DigitalSignRequest {
  offerId?: string;
  signature?: string;
  signedAt?: string;
  [key: string]: any;
}
export interface InvestorKyc {
  investorFullName: string;
  investorPan: string;
  investorAadhaar: string;
  investorPhone: string;
}
export type UserInformationPayload = Record<string, any>;
export type EntityDetailsPayload = Record<string, any>;
export type KycPayload = {
  pan: string;
  aadhaar: string;
  gst: string;
  investors?: InvestorKyc[];
};
export type BankDetailsPayload = Record<string, any>;
export type FinancialInformationPayload = Record<string, any>;
export type DocumentUploadPayload = Record<string, any>;
export type DocumentUpdatePayload = Record<string, any>;

