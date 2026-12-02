export const LenderAnalyticsResponse = {
  success: {
    status: true,
    message: "Lender analytics fetched successfully",

    data: {
      summary: {
        totalLent: 2500000,
        expectedReturns: 50000,
        avgYield: 14.2,
        capacityUsed: 62,
      },

      portfolioPerformance: [
        {
          month: "Apr",
          deployed: 2.1,
          returns: 2.35,
        },
        {
          month: "May",
          deployed: 2.4,
          returns: 2.7,
        },
        {
          month: "Jun",
          deployed: 2.8,
          returns: 3.1,
        },
        {
          month: "Jul",
          deployed: 3.1,
          returns: 3.45,
        },
        {
          month: "Aug",
          deployed: 3.4,
          returns: 3.8,
        },
        {
          month: "Sep",
          deployed: 3.8,
          returns: 4.2,
        },
      ],

      riskDistribution: [
        {
          band: "Low Risk",
          share: 45,
          tone: "success",
        },
        {
          band: "Moderate Risk",
          share: 35,
          tone: "warning",
        },
        {
          band: "High Risk",
          share: 20,
          tone: "danger",
        },
      ],

      eligibility: {
        band: "Premium",
        capacity: 5000000,
        deployed: 3100000,

        checks: [
          {
            label: "KYC verification completed",
            done: true,
          },
          {
            label: "Bank account verified",
            done: true,
          },
          {
            label: "Financial information verified",
            done: true,
          },
          {
            label: "Risk assessment completed",
            done: true,
          },
          {
            label: "Lending capacity available",
            done: true,
          },
          {
            label: "Additional verification required",
            done: false,
          },
        ],
      },
    },
  },

  failed: {
    status: false,
    message: "Unable to fetch lender analytics",
    data: null,
  },
};

export const LenderReturnsResponse = {
  success: {
    status: true,
    message: "Returns fetched successfully",

    data: {
      summary: {
        principalRepaid: 620000,
        interestEarned: 90150,
        totalReceived: 710150,
      },

      monthlyInflow: [
        {
          id: "RET-1001",
          period: "Apr 2026",
          principal: 85000,
          interest: 12000,
          total: 97000,
          tone: "success",
        },
        {
          id: "RET-1002",
          period: "May 2026",
          principal: 92000,
          interest: 13500,
          total: 105500,
          tone: "success",
        },
        {
          id: "RET-1003",
          period: "Jun 2026",
          principal: 105000,
          interest: 14800,
          total: 119800,
          tone: "success",
        },
        {
          id: "RET-1004",
          period: "Jul 2026",
          principal: 98000,
          interest: 15200,
          total: 113200,
          tone: "success",
        },
        {
          id: "RET-1005",
          period: "Aug 2026",
          principal: 115000,
          interest: 16750,
          total: 131750,
          tone: "success",
        },
        {
          id: "RET-1006",
          period: "Sep 2026",
          principal: 125000,
          interest: 17900,
          total: 142900,
          tone: "success",
        },
      ],

      maxMonthlyInflow: 142900,
    },
  },

  failed: {
    status: false,
    message: "Unable to fetch returns",
    data: null,
  },
};

export const LenderPortfolioResponse = {
  success: {
    status: true,
    message: "Portfolio fetched successfully",

    data: {
      summary: {
        totalInvested: 1300000,
        outstanding: 840000,
        received: 460000,
        activePositions: 4,
      },

      portfolio: [
        {
          id: "INV-1001",
          borrower: "Harshitha",
          invested: 250000,
          outstanding: 175000,
          rate: 12.5,
          received: 75000,
          status: "On Track",
          tone: "success",
        },
        {
          id: "INV-1002",
          borrower: "ABC Enterprises",
          invested: 400000,
          outstanding: 280000,
          rate: 14,
          received: 120000,
          status: "On Track",
          tone: "success",
        },
        {
          id: "INV-1003",
          borrower: "Ravi Kumar",
          invested: 150000,
          outstanding: 60000,
          rate: 13,
          received: 90000,
          status: "Delayed",
          tone: "warning",
        },
        {
          id: "INV-1004",
          borrower: "XYZ Technologies",
          invested: 500000,
          outstanding: 325000,
          rate: 15,
          received: 175000,
          status: "On Track",
          tone: "success",
        },
      ],
    },
  },

  failed: {
    status: false,
    message: "Unable to fetch portfolio",
    data: null,
  },
};

export const LenderMatchedBorrowersResponse = {
  success: {
    status: true,
    message: "Matched borrowers fetched successfully",

    data: [
      {
        id: "OPP-1001",
        borrower: "Honey",
        entity: "Individual",
        location: "Hyderabad",
        grade: "A",
        matchScore: 96,
        amount: 250000,
        rate: 12.5,
        tenure: 24,
        score: 785,
        reason:
          "Matches your preferred ticket size, tenure and low-risk lending criteria.",
        tone: "success",
      },
      {
        id: "OPP-1002",
        borrower: "ABC Enterprises",
        entity: "Business",
        location: "Bengaluru",
        grade: "A+",
        matchScore: 92,
        amount: 500000,
        rate: 14,
        tenure: 36,
        score: 812,
        reason:
          "Strong credit profile with a suitable loan amount and repayment history.",
        tone: "success",
      },
      {
        id: "OPP-1003",
        borrower: "Ravi Kumar",
        entity: "Individual",
        location: "Chennai",
        grade: "B+",
        matchScore: 84,
        amount: 150000,
        rate: 13.5,
        tenure: 18,
        score: 742,
        reason:
          "Good tenure alignment with moderate risk and suitable investment amount.",
        tone: "warning",
      },
      {
        id: "OPP-1004",
        borrower: "XYZ Technologies",
        entity: "Business",
        location: "Pune",
        grade: "A",
        matchScore: 88,
        amount: 750000,
        rate: 15,
        tenure: 48,
        score: 778,
        reason:
          "Business profile and expected return align with your lending preferences.",
        tone: "success",
      },
    ],
  },

  failed: {
    status: false,
    message: "Unable to fetch matched borrowers",
    data: null,
  },
};
export const LenderOpportunitiesResponse = {
  success: {
    status: true,
    message: "Opportunities fetched successfully",

    data: [
      {
        id: "OPP-1001",
        borrower: "Prasad",
        entity: "Individual",
        location: "Hyderabad",
        grade: "A",
        amount: 250000,
        rate: 12.5,
        tenure: 24,
        score: 785,
        purpose: "Home renovation and property improvement",
        funded: 65,
        tone: "success",
      },
      {
        id: "OPP-1001",
        borrower: " Hemanth",
        entity: "Business",
        location: "Bengaluru",
        grade: "A",
        amount: 500000,
        rate: 14,
        tenure: 36,
        score: 812,
        purpose: "Business expansion and working capital",
        funded: 42,
        tone: "success",
      },
      {
        id: "OPP-1001",
        borrower: "Harshitha",
        entity: "Individual",
        location: "Chennai",
        grade: "B",
        amount: 150000,
        rate: 13.5,
        tenure: 18,
        score: 742,
        purpose: "Education and professional development",
        funded: 78,
        tone: "warning",
      },
      {
        id: "OPP-1001",
        borrower: "XYZ Technologies",
        entity: "Business",
        location: "Pune",
        grade: "A",
        amount: 750000,
        rate: 15,
        tenure: 48,
        score: 778,
        purpose: "Technology infrastructure and business growth",
        funded: 35,
        tone: "success",
      },
      {
        id: "OPP-1001",
        borrower: "Priya Sharma",
        entity: "Individual",
        location: "Mumbai",
        grade: "C",
        amount: 100000,
        rate: 16,
        tenure: 12,
        score: 698,
        purpose: "Medical expenses and emergency requirements",
        funded: 55,
        tone: "warning",
      },
    ],
  },

  failed: {
    status: false,
    message: "Unable to fetch opportunities",
    data: null,
   },
};
  export const LenderOpportunityDetailResponse = {
  success: {
    status: true,
    message: "Opportunity details fetched successfully",
    data: {
      id: "OPP-1001",
      borrower: "harshitha",
      entity: "Individual",
      location: "Hyderabad",
      grade: "A",
      amount: 250000,
      rate: 12.5,
      tenure: 24,
      score: 785,
      purpose: "Home renovation and property improvement",
      funded: 65,
      tone: "success",
    },
  },

  failed: {
    status: false,
    message: "Opportunity not found",
    data: null,
  },
};

export const LenderEligibilityResponse = {
  success: {
    status: true,
    message: "Lending eligibility fetched successfully",
    data: {
      capacity: 2000000,
      deployed: 850000,
      available: 1150000,
    },
  },

  failed: {
    status: false,
    message: "Unable to fetch lending eligibility",
    data: null,
  },
};

export const LenderFundOpportunityResponse = {
  success: {
    status: true,
    message: "Funding committed successfully",
    data: {
      status: "Committed",
    },
  },

  failed: {
    status: false,
    message: "Unable to commit funding",
    data: null,
  },
};


export interface Lender {
  id: string;
  name: string;

  emi: number;
  expiresAt: string;
  processingFee: number;
  rate: number;
  totalPayable: number;
}