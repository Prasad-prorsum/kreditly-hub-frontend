/**
 * KREDITLY — single static dataset.
 * Everything the UI renders comes from here, served through src/lib/api.ts
 * so the screens are already wired the way real API calls will work.
 */

export type Role = "borrower" | "lender";
export type EntityType = "individual" | "organization";
export type StatusTone = "neutral" | "primary" | "success" | "warning" | "info" | "danger";

export interface DocumentRequirement {
  id: string;
  label: string;
  hint: string;
  roles: Role[];
  entity: EntityType[];
  uploaded: boolean;
  required?: boolean;
}

export const OTP_CODE = "123456";
export const OTP_RESEND_SECONDS = 30;

export const currency = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

/* ------------------------------------------------------------------ */
/*                     Public website                                 */
/* ------------------------------------------------------------------ */

export const marketing = {
  tagline: "Lending, matched.",
  headline: "Credit that connects borrowers and lenders directly",
  sub: "Kreditly is a regulated marketplace where verified borrowers meet verified lenders. One identity, two roles, complete transparency.",
  stats: [
    { label: "Disbursed", value: "₹412 Cr" },
    { label: "Active lenders", value: "8,240" },
    { label: "Avg. approval", value: "26 hrs" },
    { label: "Repayment rate", value: "98.4%" },
  ],
  features: [
    {
      title: "Apply once, compare many",
      body: "Submit a single verified application and receive competing offers from multiple lenders.",
    },
    {
      title: "Risk-scored matching",
      body: "Lenders see matched borrowers ranked by an eligibility and risk score built from verified KYC and financials.",
    },
    {
      title: "One account, both roles",
      body: "Switch between borrowing and lending with an OTP. Your documents carry over, only the gaps are collected.",
    },
    {
      title: "Transparent repayments",
      body: "Live EMI schedules, auto-debit tracking and settlement reports for every party on the loan.",
    },
  ],
  steps: [
    { n: "01", title: "Verify identity", body: "Login with phone or email and confirm with OTP." },
    { n: "02", title: "Pick your role", body: "Borrower, lender, or both — create your role ID." },
    { n: "03", title: "Complete profile", body: "KYC, documents, bank and financial information." },
    { n: "04", title: "Transact", body: "Apply, receive offers, fund deals and track repayments." },
  ],
};

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export const documentCatalog: DocumentRequirement[] = [
  {
    id: "pan",
    label: "PAN card",
    hint: "Individual PAN",
    roles: ["borrower", "lender"],
    entity: ["individual"],
    uploaded: true,
    required: true,
  },

  {
    id: "aadhaar",
    label: "Aadhaar",
    hint: "Masked Aadhaar accepted",
    roles: ["borrower", "lender"],
    entity: ["individual"],
    uploaded: true,
    required: true,
  },

  {
    id: "selfie",
    label: "Live selfie",
    hint: "Face match with KYC",
    roles: ["borrower", "lender"],
    entity: ["individual"],
    uploaded: false,
    required: false,
  },

  {
    id: "coi",
    label: "Certificate of incorporation",
    hint: "Registrar issued",
    roles: ["borrower", "lender"],
    entity: ["organization"],
    uploaded: false,
    required: true,
  },

  {
    id: "gst",
    label: "GST registration",
    hint: "GSTIN certificate",
    roles: ["borrower", "lender"],
    entity: ["organization"],
    uploaded: false,
    required: true,
  },

  {
    id: "board_resolution",
    label: "Board resolution",
    hint: "Authorised signatory proof",
    roles: ["borrower", "lender"],
    entity: ["organization"],
    uploaded: false,
    required: false,
  },

  {
    id: "salary_slips",
    label: "Salary slips (3 months)",
    hint: "Borrower income proof",
    roles: ["borrower"],
    entity: ["individual"],
    uploaded: false,
    required: false,
  },

  {
    id: "itr",
    label: "ITR (2 years)",
    hint: "Borrower income proof",
    roles: ["borrower"],
    entity: ["individual", "organization"],
    uploaded: false,
    required: false,
  },

  {
    id: "bank_statement",
    label: "Bank statement (6 months)",
    hint: "Borrower repayment capacity",
    roles: ["borrower", "lender"],
    entity: ["individual", "organization"],
    uploaded: true,
    required: true,
  },

  {
    id: "audited_financials",
    label: "Audited financials",
    hint: "Borrower organization only",
    roles: ["borrower"],
    entity: ["organization"],
    uploaded: false,
    required: false,
  },

  {
    id: "net-worth",
    label: "Net worth certificate",
    hint: "Lender capacity proof",
    roles: ["lender"],
    entity: ["individual", "organization"],
    uploaded: false,
  },

  {
    id: "source-of-funds",
    label: "Source of funds declaration",
    hint: "Lender compliance",
    roles: ["lender"],
    entity: ["individual", "organization"],
    uploaded: false,
  },

  {
    id: "investment-mandate",
    label: "Investment mandate",
    hint: "Lender organization only",
    roles: ["lender"],
    entity: ["organization"],
    uploaded: false,
  },
];

export const profileSections = {
  common: ["User information", "Individual / Organization", "KYC", "Documents", "Bank details"],
  borrower: ["Financial information"],
  lender: ["Lending information", "Lending eligibility"],
};

/* ------------------------------------------------------------------ */
/* Borrower data                                                       */
/* ------------------------------------------------------------------ */

export const borrowerDashboard = {
  applicationStatus: {
    reference: "KB-APP-20482",
    stage: "Under lender review",
    progress: 60,
    steps: ["Submitted", "Verified", "Under lender review", "Offer issued", "Disbursed"],
  },
  pendingActions: [
    { id: "pa1", label: "Upload live selfie for KYC face match", tone: "warning" as StatusTone },
    { id: "pa2", label: "Sign loan agreement for offer KL-3391", tone: "info" as StatusTone },
    { id: "pa3", label: "EMI of ₹18,450 due on 05 Sep", tone: "danger" as StatusTone },
  ],
  summary: {
    activeLoans: 2,
    outstanding: 742000,
    nextEmi: 18450,
    nextEmiDate: "05 Sep 2026",
    paidThisYear: 221400,
    creditScore: 764,
  },
};

export const recommendedProducts = [
  {
    id: "rp1",
    name: "Salaried Personal Loan",
    lender: "Northbridge Capital",
    rate: "12.4%",
    max: 800000,
    tenure: "12–48 months",
    tone: "primary" as StatusTone,
    tag: "Best match",
  },
  {
    id: "rp2",
    name: "Working Capital Line",
    lender: "Aster Finserv",
    rate: "14.9%",
    max: 2500000,
    tenure: "6–24 months",
    tone: "info" as StatusTone,
    tag: "For organizations",
  },
  {
    id: "rp3",
    name: "Secured Gold Loan",
    lender: "Vayu Credit",
    rate: "9.75%",
    max: 500000,
    tenure: "6–36 months",
    tone: "success" as StatusTone,
    tag: "Lowest rate",
  },
];

export const borrowerApplications = [
  {
    id: "KB-APP-20482",
    product: "Salaried Personal Loan",
    amount: 600000,
    tenure: 36,
    submitted: "18 Aug 2026",
    status: "Under lender review",
    tone: "info" as StatusTone,
  },
  {
    id: "KB-APP-20337",
    product: "Working Capital Line",
    amount: 1500000,
    tenure: 18,
    submitted: "02 Aug 2026",
    status: "Offer issued",
    tone: "success" as StatusTone,
  },
  {
    id: "KB-APP-20115",
    product: "Consumer Durable Loan",
    amount: 120000,
    tenure: 12,
    submitted: "11 Jul 2026",
    status: "Rejected",
    tone: "danger" as StatusTone,
  },
];

export const loanOffers = [
  {
    id: "KL-3391",
    lender: "Northbridge Capital",
    amount: 600000,
    rate: 12.4,
    tenure: 36,
    emi: 20060,
    processingFee: 6000,
    totalPayable: 722160,
    expiresIn: "3 days",
    tone: "primary" as StatusTone,
  },
  {
    id: "KL-3388",
    lender: "Aster Finserv",
    amount: 600000,
    rate: 13.6,
    tenure: 36,
    emi: 20390,
    processingFee: 3000,
    totalPayable: 734040,
    expiresIn: "5 days",
    tone: "info" as StatusTone,
  },
  {
    id: "KL-3372",
    lender: "Vayu Credit",
    amount: 550000,
    rate: 11.8,
    tenure: 24,
    emi: 25830,
    processingFee: 8250,
    totalPayable: 619920,
    expiresIn: "1 day",
    tone: "success" as StatusTone,
  },
];

export const creditProfile = {
  score: 764,
  band: "Very good",
  maxEligible: 1450000,
  utilisation: 34,
  factors: [
    { label: "Repayment history", value: 92, tone: "success" as StatusTone },
    { label: "Credit utilisation", value: 66, tone: "warning" as StatusTone },
    { label: "Income stability", value: 84, tone: "success" as StatusTone },
    { label: "Existing obligations", value: 58, tone: "warning" as StatusTone },
    { label: "Document completeness", value: 70, tone: "info" as StatusTone },
  ],
};

export const borrowerActiveLoans = [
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
    tone: "primary" as StatusTone,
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
    tone: "info" as StatusTone,
  },
];

export const repaymentSchedule = [
  { id: "r1", due: "05 Sep 2026", loan: "KLN-88120", amount: 18450, status: "Upcoming", tone: "info" as StatusTone },
  { id: "r2", due: "12 Sep 2026", loan: "KLN-87204", amount: 12800, status: "Upcoming", tone: "info" as StatusTone },
  { id: "r3", due: "05 Aug 2026", loan: "KLN-88120", amount: 18450, status: "Paid", tone: "success" as StatusTone },
  { id: "r4", due: "12 Aug 2026", loan: "KLN-87204", amount: 12800, status: "Paid", tone: "success" as StatusTone },
  { id: "r5", due: "05 Jul 2026", loan: "KLN-88120", amount: 18450, status: "Paid late", tone: "warning" as StatusTone },
];
export const individualLoanPurposes = [
  { value: "PERSONAL", label: "Personal Loan" },
  { value: "HOME", label: "Home Loan" },
  { value: "VEHICLE", label: "Vehicle Loan" },
  { value: "EDUCATION", label: "Education Loan" },
  { value: "BUSINESS", label: "Business Loan" },
  { value: "WORKING_CAPITAL", label: "Working Capital" },
  { value: "DEBT_CONSOLIDATION", label: "Debt Consolidation" },
  { value: "LOAN_AGAINST_PROPERTY", label: "Loan Against Property" },
  { value: "MEDICAL_EMERGENCY", label: "Medical Emergency" },
  { value: "EQUIPMENT_MACHINERY", label: "Equipment & Machinery" },
  { value: "AGRICULTURE", label: "Agriculture Loan" },
];

export const organizationLoanPurposes = [
  { value: "WORKING_CAPITAL", label: "Working Capital" },
  { value: "MACHINERY_PURCHASE", label: "Machinery Purchase" },
  { value: "BUSINESS_EXPANSION", label: "Business Expansion" },
  { value: "RENOVATION", label: "Renovation" },
  { value: "NEW_BUSINESS", label: "New Business" },
  { value: "MSME", label: "MSME" },
  { value: "OTHER", label: "Other" },
];


/* ------------------------------------------------------------------ */
/* Lender data                                                         */
/* ------------------------------------------------------------------ */

export const lenderDashboard = {
  summary: {
    totalLent: 4250000,
    expectedReturns: 682000,
    activeLoans: 14,
    avgYield: 13.8,
    capacityUsed: 62,
    lendingCapacity: 6800000,
  },
  portfolioPerformance: [
    { month: "Mar", deployed: 1.2, returns: 0.08 },
    { month: "Apr", deployed: 1.9, returns: 0.15 },
    { month: "May", deployed: 2.4, returns: 0.23 },
    { month: "Jun", deployed: 3.1, returns: 0.34 },
    { month: "Jul", deployed: 3.8, returns: 0.49 },
    { month: "Aug", deployed: 4.25, returns: 0.68 },
  ],
  riskDistribution: [
    { band: "A — Low risk", share: 42, tone: "success" as StatusTone },
    { band: "B — Moderate", share: 31, tone: "primary" as StatusTone },
    { band: "C — Elevated", share: 19, tone: "warning" as StatusTone },
    { band: "D — High", share: 8, tone: "danger" as StatusTone },
  ],
};

export const opportunities = [
  {
    id: "OPP-5521",
    borrower: "Rhea M.",
    entity: "individual" as EntityType,
    purpose: "Debt consolidation",
    amount: 600000,
    funded: 45,
    rate: 12.4,
    tenure: 36,
    grade: "A",
    tone: "success" as StatusTone,
    score: 764,
    location: "Bengaluru",
  },
  {
    id: "OPP-5518",
    borrower: "Kalyan Traders Pvt Ltd",
    entity: "organization" as EntityType,
    purpose: "Working capital",
    amount: 1500000,
    funded: 72,
    rate: 14.9,
    tenure: 18,
    grade: "B",
    tone: "primary" as StatusTone,
    score: 712,
    location: "Hyderabad",
  },
  {
    id: "OPP-5509",
    borrower: "Imran S.",
    entity: "individual" as EntityType,
    purpose: "Equipment purchase",
    amount: 350000,
    funded: 18,
    rate: 16.2,
    tenure: 24,
    grade: "C",
    tone: "warning" as StatusTone,
    score: 668,
    location: "Pune",
  },
  {
    id: "OPP-5496",
    borrower: "Nandini R.",
    entity: "individual" as EntityType,
    purpose: "Education",
    amount: 900000,
    funded: 90,
    rate: 11.2,
    tenure: 48,
    grade: "A",
    tone: "success" as StatusTone,
    score: 788,
    location: "Chennai",
  },
];

export const matchedBorrowers = opportunities.slice(0, 3).map((o, i) => ({
  ...o,
  matchScore: [96, 88, 74][i],
  reason: [
    "Matches your risk band, tenure and ticket-size preference",
    "Sector matches your mandate; strong GST filings",
    "Higher yield within your elevated-risk allocation",
  ][i],
}));

export const lenderPortfolio = [
  {
    id: "INV-2201",
    borrower: "Rhea M.",
    invested: 300000,
    outstanding: 254000,
    rate: 12.4,
    received: 61200,
    status: "On track",
    tone: "success" as StatusTone,
  },
  {
    id: "INV-2185",
    borrower: "Kalyan Traders Pvt Ltd",
    invested: 900000,
    outstanding: 742000,
    rate: 14.9,
    received: 198400,
    status: "On track",
    tone: "success" as StatusTone,
  },
  {
    id: "INV-2140",
    borrower: "Imran S.",
    invested: 200000,
    outstanding: 181000,
    rate: 16.2,
    received: 19800,
    status: "Delayed 9 days",
    tone: "warning" as StatusTone,
  },
];

export const lenderReturns = [
  { id: "ret1", period: "Aug 2026", principal: 84200, interest: 41800, tone: "success" as StatusTone },
  { id: "ret2", period: "Jul 2026", principal: 81600, interest: 40100, tone: "success" as StatusTone },
  { id: "ret3", period: "Jun 2026", principal: 78900, interest: 38400, tone: "success" as StatusTone },
  { id: "ret4", period: "May 2026", principal: 61200, interest: 29700, tone: "success" as StatusTone },
];

export const lendingEligibility = {
  capacity: 6800000,
  deployed: 4250000,
  band: "Accredited — Tier 2",
  checks: [
    { label: "KYC verified", done: true },
    { label: "Bank account penny-drop", done: true },
    { label: "Net worth certificate", done: false },
    { label: "Source of funds declaration", done: false },
  ],
};

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

export const transactions = [
  { id: "TXN-90211", date: "12 Aug 2026", desc: "EMI debit — KLN-88120", role: "borrower" as Role, amount: -18450, status: "Success", tone: "success" as StatusTone },
  { id: "TXN-90188", date: "10 Aug 2026", desc: "Repayment credit — INV-2185", role: "lender" as Role, amount: 24600, status: "Success", tone: "success" as StatusTone },
  { id: "TXN-90142", date: "04 Aug 2026", desc: "Funding — OPP-5518", role: "lender" as Role, amount: -900000, status: "Success", tone: "success" as StatusTone },
  { id: "TXN-90098", date: "28 Jul 2026", desc: "Disbursal — KLN-87204", role: "borrower" as Role, amount: 400000, status: "Success", tone: "success" as StatusTone },
  { id: "TXN-90031", date: "22 Jul 2026", desc: "Processing fee — KL-3372", role: "borrower" as Role, amount: -8250, status: "Refunded", tone: "warning" as StatusTone },
];

export const notifications = [
  { id: "n1", title: "New offer received", body: "Northbridge Capital issued offer KL-3391 at 12.4%.", time: "2h ago", unread: true, tone: "primary" as StatusTone },
  { id: "n2", title: "EMI due soon", body: "₹18,450 for KLN-88120 is due on 05 Sep 2026.", time: "6h ago", unread: true, tone: "warning" as StatusTone },
  { id: "n3", title: "Repayment credited", body: "₹24,600 received from Kalyan Traders Pvt Ltd.", time: "1d ago", unread: false, tone: "success" as StatusTone },
  { id: "n4", title: "Document required", body: "Live selfie pending for KYC face match.", time: "2d ago", unread: false, tone: "info" as StatusTone },
];

export const supportTickets = [
  { id: "SUP-4412", subject: "Bank account verification failed", status: "Open", tone: "warning" as StatusTone, updated: "3h ago" },
  { id: "SUP-4380", subject: "Request EMI date change", status: "Resolved", tone: "success" as StatusTone, updated: "6d ago" },
];

export const faqs = [
  { q: "How is my lending capacity calculated?", a: "Capacity is derived from your verified net worth, source-of-funds declaration and past repayment behaviour on the platform." },
  { q: "Can I be a borrower and a lender at the same time?", a: "Yes. Enable the second role from the role switcher; an OTP verification and a role-specific profile check are required." },
  { q: "Do I re-upload documents when adding a second role?", a: "No. Documents already verified stay with your account. Only the documents missing for the new role are collected." },
  { q: "What happens if a borrower delays repayment?", a: "Auto-debit retries run for 5 days, late fees apply, and the loan is flagged in your portfolio risk view." },
];


// lib/fake-data/ticket-data.ts
export const fakeTicketDetails = {
  id: "T-2024-0042",
  subject: "Bank verification failed - UPI transaction declined",
  status: "in-progress",
  tone: "warning",
  priority: "high",
  category: "Banking / Payments",
  created: "2024-01-15 09:30 AM",
  updated: "2024-01-16 02:15 PM",
  messages: [
    {
      id: "msg-001",
      author: "You",
      message: "I tried to verify my bank account for loan repayment, but the UPI transaction keeps failing. I've tried 3 times and my bank says the transaction is being declined at the merchant end. This is urgent as my repayment is due in 2 days.",
      timestamp: "2024-01-15 09:30 AM",
      isSupport: false
    },
    {
      id: "msg-002",
      author: "Support Team",
      message: "Thank you for reaching out. We understand your urgency regarding the bank verification. Our technical team has been notified and we're investigating the issue with the UPI gateway provider. Could you please confirm which bank you're trying to link?",
      timestamp: "2024-01-15 11:45 AM",
      isSupport: true
    },
    {
      id: "msg-003",
      author: "You",
      message: "I'm trying to link my HDFC Bank account. The UPI ID is hdfc@upi. I've successfully used this same account for other platforms, so I'm not sure why it's failing here. I've attached a screenshot of the error message I'm getting.",
      timestamp: "2024-01-15 01:20 PM",
      isSupport: false
    },
    {
      id: "msg-004",
      author: "Support Team",
      message: "Thank you for the details and screenshot. We've identified a configuration issue with the HDFC UPI integration on our end. Our engineering team is deploying a fix right now. We expect this to be resolved within 2-3 hours. We'll update you as soon as it's fixed.",
      timestamp: "2024-01-15 03:00 PM",
      isSupport: true
    },
    {
      id: "msg-005",
      author: "Support Team",
      message: "Good news! The UPI integration issue has been resolved. We've tested it with HDFC accounts and it's working properly now. Could you please try the bank verification process again? We've extended your repayment deadline by 3 days to give you enough time. Let us know if you face any further issues.",
      timestamp: "2024-01-16 10:30 AM",
      isSupport: true
    },
    {
      id: "msg-006",
      author: "You",
      message: "Thank you so much for the quick resolution! I just tried the verification and it worked perfectly. I've successfully linked my bank account. Really appreciate the support and the deadline extension!",
      timestamp: "2024-01-16 12:00 PM",
      isSupport: false
    },
    {
      id: "msg-007",
      author: "You",
      message: "Actually, one more question - I've linked the account, but when I try to repay my loan, the amount is showing as pending. Is there a delay in the system?",
      timestamp: "2024-01-16 12:15 PM",
      isSupport: false
    },
    {
      id: "msg-008",
      author: "Support Team",
      message: "Thank you for letting us know. There can be a slight delay (5-10 minutes) for the payment to reflect in our system after a successful UPI transaction. Could you please check after 15 minutes? If it still shows as pending, we'll investigate further.",
      timestamp: "2024-01-16 12:30 PM",
      isSupport: true
    }
  ]
};

