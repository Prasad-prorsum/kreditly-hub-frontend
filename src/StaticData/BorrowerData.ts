export const BorrowerActiveLoansResponse = {
  success: {
    status: true,
    message: "Active loans fetched successfully",
    data: [
      {
        id: "KLN-88120",
        lender: "Northbridge Capital",
        principal: 500000,
        outstanding: 412000,
        rate: 12.4,
        emi: 18450,
        nextDue: "05 Sep 2026",
        paid: 8,
        total: 36,
        tone: "primary" ,
      },
      {
        id: "KLN-87204",
        lender: "Vayu Credit",
        principal: 400000,
        outstanding: 330000,
        rate: 11.8,
        emi: 12800,
        nextDue: "12 Sep 2026",
        paid: 6,
        total: 24,
        tone: "info",
      },
    ],
  },
};

export const CreditResponse = {
  success: {
    status: true,
    message: "Credit profile fetched successfully",
    data: {
      score: 742,
      band: "Good",
      maxEligible: 750000,
      utilisation: 32,
      factors: [
        {
          label: "Payment history",
          value: 92,
          tone: "success" ,
        },
        {
          label: "Credit utilisation",
          value: 78,
          tone: "warning" ,
        },
        {
          label: "Credit history",
          value: 85,
          tone: "info" ,
        },
        {
          label: "Credit mix",
          value: 74,
          tone: "primary" ,
        },
      ],
    },
  },
};
export const LoanOffersResponse = {
  success: {
    status: true,
    message: "Loan offers fetched successfully",
    data: [
      {
        id: "OFF-10001",
        lender: "Northbridge Capital",
        amount: 500000,
        rate: 11.5,
        tenure: 36,
        emi: 16482,
        processingFee: 5000,
        totalPayable: 593352,
      },
      {
        id: "OFF-10002",
        lender: "Vayu Credit",
        amount: 500000,
        rate: 12.2,
        tenure: 36,
        emi: 16648,
        processingFee: 4500,
        totalPayable: 603828,
      },
      {
        id: "OFF-10003",
        lender: "Bright Finance",
        amount: 500000,
        rate: 12.8,
        tenure: 36,
        emi: 16791,
        processingFee: 6000,
        totalPayable: 610476,
      },
      {
        id: "OFF-10004",
        lender: "Kreditly Partner Bank",
        amount: 500000,
        rate: 13.1,
        tenure: 36,
        emi: 16861,
        processingFee: 4000,
        totalPayable: 611796,
      },
    ],
  },
};

export const ApplyLoanResponse = {
  validateProfile: {
    status: true,
    message: "Profile verified successfully",
    data: {
      profileVerified: true,
      profileCompletion: 100,
    },
  },

  profileIncomplete: {
    status: true,
    message:
      "Please complete your profile before applying for a loan",
    data: {
      profileVerified: false,
      profileCompletion: 72,
    },
  },

  matchedLenders: {
    status: true,
    message: "Matched lenders fetched successfully",
    data: [
      {
        id: "LND001",
        name: "Northbridge Capital",
        rate: "11.5%",
        minAmount: 100000,
        maxAmount: 1000000,
        processingFee: "1%",
        tenure: "12-60 months",
      },
      {
        id: "LND002",
        name: "Vayu Credit",
        rate: "11.8%",
        minAmount: 100000,
        maxAmount: 1500000,
        processingFee: "0.75%",
        tenure: "12-60 months",
      },
      {
        id: "LND003",
        name: "Bright Finance",
        rate: "12.1%",
        minAmount: 50000,
        maxAmount: 2000000,
        processingFee: "1%",
        tenure: "6-60 months",
      },
      {
        id: "LND004",
        name: "Kreditly Partner Bank",
        rate: "12.4%",
        minAmount: 100000,
        maxAmount: 2500000,
        processingFee: "0.5%",
        tenure: "12-60 months",
      },
      {
        id: "LND005",
        name: "Apex Lending",
        rate: "12.6%",
        minAmount: 100000,
        maxAmount: 1200000,
        processingFee: "1%",
        tenure: "12-48 months",
      },
      {
        id: "LND006",
        name: "Urban Credit",
        rate: "13.2%",
        minAmount: 50000,
        maxAmount: 1000000,
        processingFee: "1.25%",
        tenure: "12-60 months",
      },
    ],
  },

  requiredDocuments: {
    status: true,
    message: "Required documents fetched successfully",
    data: [
      {
        id: "DOC001",
        documentType: "pan",
        label: "PAN Card",
        hint: "Valid PAN card",
        required: true,
      },
      {
        id: "DOC002",
        documentType: "aadhaar",
        label: "Aadhaar Card",
        hint: "Valid Aadhaar card",
        required: true,
      },
      {
        id: "DOC003",
        documentType: "bank_statement_6m",
        label: "Last 6 Months Bank Statement",
        hint: "Latest six months bank statement",
        required: true,
      },
      {
        id: "DOC004",
        documentType: "payslip_6m",
        label: "Last 6 Months Payslips",
        hint: "Latest six months salary payslips",
        required: true,
      },
    ],
  },

  submitApplication: {
    status: true,
    message: "Loan application submitted successfully",
    data: {
      reference: "KRL-20260916-10001",
    },
  },
};

export const LoanOfferResponse = {
  success: {
    status: true,
    message: "Loan offers fetched successfully",
    data: [
      {
        reference: "KRL-20260916-10001",
        offers: [
          {
            id: "OFF001",
            lender: "Northbridge Capital",
            status: "pending",
            rate: 11.5,
            amount: 600000,
            tenure: 36,
            emi: 19781,
            processingFee: 6000,
            totalPayable: 712116,
            expiresIn: "2 days",
            tone: "info",
          },
          {
            id: "OFF002",
            lender: "Vayu Credit",
            status: "approved",
            rate: 11.8,
            amount: 600000,
            tenure: 36,
            emi: 19860,
            processingFee: 4500,
            totalPayable: 714960,
            expiresIn: "2 days",
            tone: "success",
          },
        ],
      },
      {
        reference: "KRL-20260915-10002",
        offers: [
          {
            id: "OFF003",
            lender: "Bright Finance",
            status: "approved",
            rate: 12.1,
            amount: 500000,
            tenure: 36,
            emi: 16620,
            processingFee: 5000,
            totalPayable: 598320,
            expiresIn: "1 day",
            tone: "success",
          },
        ],
      },
    ],
  },
};


export const AcceptOfferResponse = {
  success: {
    status: true,
    message: "Loan offer accepted successfully",
    data: {
      offerId: "OFF002",
      status: "accepted",
    },
  },
};


export const DigitalSignatureResponse = {
  success: {
    status: true,
    message: "Digital document signed successfully",
    data: {
      offerId: "OFF002",
      documentId: "DOC001",
      signedDocument: "loan-agreement-signed.pdf",
      status: "signed",
      signedAt: "2026-09-16T14:30:00",
    },
  },
};


export const BorrowerDashboardResponse = {
  status: true,
  message: "Borrower dashboard fetched successfully",
 
  data: {
    summary: {
      activeLoans: 2,
      outstanding: 450000,
      nextEmi: 18500,
      nextEmiDate: "15 Oct 2026",
      creditScore: 780,
    },
 
    applicationStatus: {
      reference: "APP-2026-00125",
      stage: "Under Review",
      progress: 60,
 
      steps: [
        "Application Submitted",
        "Documents Verified",
        "Credit Assessment",
        "Lender Review",
        "Disbursement",
      ],
    },
 
    pendingActions: [
      {
        id: "ACT-001",
        label: "Upload your latest bank statement",
        tone: "warning",
      },
      {
        id: "ACT-002",
        label: "Complete your KYC verification",
        tone: "info",
      },
      {
        id: "ACT-003",
        label: "Review and accept the lender offer",
        tone: "success",
      },
    ],
  },
};

  export const RecoverIdentifierResponse = {
  success: {
    status: true,
    message: "Account recovery details sent to your registered email",
    data: {
      email: "he****@gmail.com",
    },
  },
 
  failure: {
    status: false,
    message: "Unable to recover account. Please verify your details.",
    data: null,
  },
 
  validationError: {
    status: false,
    message: "Please enter both Aadhaar and PAN numbers.",
    data: null,
  },
};