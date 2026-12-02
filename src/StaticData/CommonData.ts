export const RegistrationResponse = {
  success: {
    status: true,
    message: "Registration successful",
    data: {
      userId: "KRT-1",
      fullName: "Durga Prasad",
      email: "user@example.com",
      phone: "9876543210",
    },
  },

  failed: {
    status: false,
    message: "Email already registered",
    data: null,
  },
};

export const OtpResponse = {
  Success: {
    status: true,
    message: "OTP sent successfully",
    data: {
      otpSent: true,
    },
  },

  failed: {
    status: false,
    message: "Failed to send OTP",
    data: null,
  },

  verifySuccess: {
    status: true,
    message: "OTP verified successfully",
    data: {
      verified: true,
    },
  },

  verifyFailed: {
    status: false,
    message: "Invalid OTP",
    data: null,
  },
};
export const TicketResponse = {
  raiseSuccess: {
    status: true,
    message: "Support ticket raised successfully",
    data: {
      ticketId: "TKT10001",
      subject: "Unable to update profile",
      description: "I am unable to update my profile details.",
      category: "Profile",
      priority: "Medium",
      status: "Open",
      createdAt: "2026-09-11T10:30:00",
    },
  },

  raiseFailed: {
    status: false,
    message: "Unable to raise support ticket",
    data: null,
  },

  listSuccess: {
    status: true,
    message: "Tickets fetched successfully",
    data: [
      {
        id: "TKT10001",
        subject: "Unable to update profile",
        tone: "warning",
        status: "Open",
        updated: "Sep 11, 2026",
      },
      {
        id: "TKT10002",
        subject: "KYC document issue",
        tone: "danger",
        status: "In Progress",
        updated: "Sep 10, 2026",
      },
      {
        id: "TKT10003",
        subject: "Loan application query",
        tone: "success",
        status: "Closed",
        updated: "Sep 8, 2026",
      },
    ],
  },

  listFailed: {
    status: false,
    message: "Unable to fetch tickets",
    data: null,
  },
  detailsSuccess: {
    status: true,
    message: "Ticket details fetched successfully",
    data: {
      id: "TKT10001",
      subject: "Unable to update profile",
      status: "open",
      priority: "Medium",
      category: "Profile",
      created: "Sep 11, 2026",
      updated: "Sep 11, 2026",

      messages: [
        {
          id: 1,
          message:
            "I am unable to update my profile details. I tried updating my personal information, but the changes are not being saved.",
        },
      ],

      updates: [
        {
          id: 1,
          title: "Support team updated the ticket",
          description:
            "Your ticket is currently being reviewed by the support team.",
          timestamp: "Sep 11, 2026",
          type: "support",
        },
        {
          id: 2,
          title: "Additional information requested",
          description:
            "The support team requested additional information to proceed with your request.",
          timestamp: "Sep 11, 2026",
          type: "information",
        },
        {
          id: 3,
          title: "Ticket assigned to support",
          description:
            "Your ticket has been assigned to a support representative for review.",
          timestamp: "Sep 11, 2026",
          type: "assigned",
        },
        {
          id: 4,
          title: "Ticket created",
          description: "Your support request was successfully submitted.",
          timestamp: "Sep 11, 2026",
          type: "created",
        },
      ],
    },
  },
};

//notification

export const NotificationResponse = {
  success: {
    status: true,
    message: "Notifications fetched successfully",
    data: [
      {
        id: "1",
        title: "Loan application approved",
        body: "Your loan application KRT-1001 has been approved.",
        unread: true,
        tone: "success",
        time: "10 min ago",
      },
      {
        id: "2",
        title: "New lender offer received",
        body: "You have received a new loan offer. Review the offer before it expires.",
        unread: true,
        tone: "info",
        time: "1 hour ago",
      },
      {
        id: "3",
        title: "EMI payment due",
        body: "Your EMI payment of ₹12,500 is due on 15 Sep 2026.",
        unread: true,
        tone: "warning",
        time: "3 hours ago",
      },
      {
        id: "4",
        title: "Profile completed",
        body: "Your borrower profile has been successfully completed.",
        unread: false,
        tone: "success",
        time: "Yesterday",
      },
    ],
  },

  failed: {
    status: false,
    message: "Failed to fetch notifications",
    data: null,
  },
};

export const TranscationsResponse = {
  success: {
    status: true,
    message: "Transactions fetched successfully",
    data: {
      stats: {
        totalCredits: 85000,
        totalDebits: 7500,
        entries: 6,
      },

      transactions: [
        {
          id: "TXN10001",
          amount: 50000,
          role: "borrower",
          status: "completed",
          desc: "Personal loan disbursement",
          date: "Sep 11, 2026",
        },
        {
          id: "TXN10002",
          amount: -2500,
          role: "borrower",
          status: "completed",
          desc: "EMI payment",
          date: "Sep 10, 2026",
        },
        {
          id: "TXN10003",
          amount: 25000,
          role: "lender",
          status: "completed",
          desc: "Loan repayment received",
          date: "Sep 09, 2026",
        },
        {
          id: "TXN10004",
          amount: -5000,
          role: "lender",
          status: "completed",
          desc: "Loan funding",
          date: "Sep 08, 2026",
        },
        {
          id: "TXN10005",
          amount: 10000,
          role: "borrower",
          status: "pending",
          desc: "Loan refund",
          date: "Sep 07, 2026",
        },
        {
          id: "TXN10006",
          amount: -0,
          role: "lender",
          status: "failed",
          desc: "Bank transfer failed",
          date: "Sep 06, 2026",
        },
      ],
    },
  },

  detailssuccess: {
    status: true,
    message: "Transaction details fetched successfully",
    data: {
      id: "TXN10001",
      amount: 50000,
      role: "borrower",
      status: "completed",
      desc: "Loan disbursement",
      date: "Sep 11, 2026",
      from: "Kreditly Finance Pvt Ltd.",
      to: "John Doe",
      paymentMode: "NEFT / Bank Transfer",
      remarks: "Loan amount credited to your registered bank account.",
      referenceNote: "Receipt for Loan Disbursement",
      processingFee: 0,
      gst: 0,
      otherCharges: 0,
      settlementDate: "Sep 11, 2026",
    },
  },
};


export const RepaymentResponse = {
  success: {
    status: true,
    message: "Repayments fetched successfully",
    data: [
      {
        id: "REP-1001",
        loan: "LN-20260001",
        loanId: "LN-20260001",
        amount: 12500,
        due: "15 Sep 2026",
        status: "Upcoming",
        transactionId: "TXN10001",
      },
      {
        id: "REP-1002",
        loan: "LN-20250021",
        loanId: "LN-20250021",
        amount: 15000,
        due: "10 Sep 2026",
        status: "Paid",
        transactionId: "TXN10002",
      },
      {
        id: "REP-1003",
        loan: "LN-20250021",
        loanId: "LN-20250021",
        amount: 15000,
        due: "10 Aug 2026",
        status: "Paid",
        transactionId: "TXN10003",
      },
      {
        id: "REP-1004",
        loan: "LN-20260015",
        loanId: "LN-20260015",
        amount: 18000,
        due: "05 Sep 2026",
        status: "Overdue",
        transactionId: "TXN10004",
      },
    ],
  },

  detailsSuccess: {
    status: true,
    message: "Repayment details fetched successfully",
    data: {
      id: "REP-1001",
      loan: "LN-20260001",
      loanId: "LN-20260001",
      amount: 12500,
      principalAmount: 10000,
      interestAmount: 2000,
      taxAmount: 500,
      due: "15 Sep 2026",
      status: "Upcoming",
      paymentMethod: "Auto Debit",
      transactionId: "TXN10004",
    },
  },
};


export const paymentResponse = {
  success: {
    status: true,
    message: "payment Details fetched successfully",
    data: 
      {
        id: "REP-1001",
        loanId: "LN-20260001",
        amount: 12500,
        mobilenumber: "1234567899",
      }
     },

  detailsSuccess: {
  "status": true,
  "message": "Payment details fetched successfully",
  "data": {
    "amountPaid": 25000,
    "currency": "INR",
    "paymentStatus": "completed",
    "paymentMessage": "Payment completed successfully",
    "loanNumber": "LN-20260001",
    "paymentMethod": "UPI (PhonePe)",
    "paymentDate": "04 Sep 2026",
    "paymentType": "EMI Payment",
    "paymentTime": "12:13 PM",
    "transactionId": "TXN8A72K91P"
  }
}
};
export const applications = [
  {
    id: "KB-APP-20482",
    product: "Personal Loan",
    amount: 1000000,
    tenure: 36,
    submitted: "21 Aug 2025",
    status: "Disbursed",
    tone: "success",
  },
  {
    id: "KB-APP-20483",
    product: "Business Loan",
    amount: 750000,
    tenure: 24,
    submitted: "25 Aug 2025",
    status: "Under Review",
    tone: "warning",
  },
  {
    id: "KB-APP-20484",
    product: "Personal Loan",
    amount: 500000,
    tenure: 18,
    submitted: "28 Aug 2025",
    status: "Pending",
    tone: "warning",
  },
];
export const digiLockerDocuments = {
  status: true,
  message: "DigiLocker documents fetched successfully",
  data: [
    {
      type: "Loan Agreement",
      fileName: "Loan_Agreement_LA-2025-000234.pdf",
      signedBy: "Ravi Kumar",
      signedOn: "21 Aug 2025, 02:30 PM",
    },
   
  ],
};
export const applicationDetails = {
  loanNumber: "LN-202508220001",
  applicationDate: "21 Aug 2025, 10:30 AM",
  lastUpdated: "21 Aug 2025, 02:45 PM",
 
  totalLoanAmount: 1090000,
  approvedAmount: 1000000,
 
  interestRate: 12.5,
  tenure: 36,
 
  status: "Disbursed",
};

export const ProfileOverallResponse = {
  success: {
    status: true,
    message: "Profile fetched successfully",
    data: {
      userId: "KRT-1",
      entity: "individual",
      fullName: "Durga Prasad",
      email: "user@example.com",
      phone: "9876543210",
      isComplete: true,
    },
  },
};

export const ProfileCompletionResponse = {
  success: {
    status: true,
    message: "Profile completion fetched successfully",
    percentage: 0,
    data: {
      percentage: 0,
      basicInfo: { status: "pending" },
      kyc: { status: "pending" },
      financial: { status: "pending" },
      bankDetails: { status: "pending" },
      documents: { status: "pending" },
    },
  },
};

export const UserInformationResponse = {
  success: {
    status: true,
    message: "User information saved successfully",
    data: {
      fullName: "Durga Prasad",
      email: "user@example.com",
      phone: "9876543210",
    },
  },
};

export const EntityDetailsResponse = {
  success: {
    status: true,
    message: "Entity details saved successfully",
    data: {
      entity: "individual",
      occupation: "Salaried",
    },
  },
};

export const KycResponse = {
  success: {
    status: true,
    message: "KYC details saved successfully",
    data: {
      pan: "ABCDE1234F",
      aadhaar: "987654321234",
    },
  },
};

export const BankDetailsResponse = {
  success: {
    status: true,
    message: "Bank details saved successfully",
    data: {
      accountHolder: "Durga Prasad",
      accountNumber: "919876543210",
      ifsc: "HDFC0000123",
      bankName: "HDFC Bank",
    },
  },
};

export const FinancialInformationResponse = {
  success: {
    status: true,
    message: "Financial information saved successfully",
    data: {
      monthlyIncome: 85000,
      employer: "Tech Corp",
      existingEmi: 12500,
      loanPurpose: "Personal",
    },
  },
};

export const RequiredDocumentsResponse = {
  success: {
    status: true,
    message: "Required documents fetched successfully",
    data: [
      { id: "pan", label: "PAN Card", required: true },
      { id: "aadhaar", label: "Aadhaar Card", required: true },
      { id: "bank_statement", label: "Bank Statement (6 Months)", required: true },
    ],
  },
};