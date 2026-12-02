import { useEffect, useMemo, useState } from "react";
 
import { Borrower, Profile } from "@/AxiosService/Apiservice";
import { individualLoanPurposes, organizationLoanPurposes } from "@/StaticData/static-data";
 
import { useAppSelector } from "@/Store/hooks";
import { BankDetails } from "./BankDetails";
 
import type {
  Step,
  Lender,
  RequiredDocument,
  ApplicationDocument,
} from "./types";
 
import { ApplyValidating } from "./ApplyValidating";
import { ApplyIncomplete } from "./ApplyIncomplete";
import { ApplySuccess } from "./ApplySuccess";
import { RequiredDocuments } from "./RequiredDocuments";
import { MatchedLenders } from "./MatchedLenders";
import { useSession } from "@/Store/session";
import { LoanDetails } from "./LoanDetails";
import { ProfileProgress } from "@/pages/Profile/ProfileProgress";
 
function ApplyPage() {
  const { session, userId: currentUserId } = useSession();
  const UserId = currentUserId || session?.userId || "KRT-1";
 
  const [amount, setAmount] = useState();
  const [tenure, setTenure] = useState();
 
  const entityTypeFromStore = useAppSelector(
    (state) => state.profile?.entity
  );
  const loanPurposes =
  entityTypeFromStore?.toLowerCase() === "individual"
    ? individualLoanPurposes
    : organizationLoanPurposes;
 
 
  const profileFields = useAppSelector(
    (state) => state.profile?.fields
  );
 
  const [purpose, setPurpose] = useState("");
 
  const activeRole = session?.activeRole || "BORROWER";
 
  const [step, setStep] = useState<Step>("details");
 
  const [lenders, setLenders] = useState<Lender[]>([]);
 
  const [selectedLenders, setSelectedLenders] = useState<string[]>([]);


   
  const [accountHolder, setAccountHolder] = useState("");
const [accountNumber, setAccountNumber] = useState("");
const [ifsc, setIfsc] = useState("");
const [bankName, setBankName] = useState("");
 
  const [requiredDocuments, setRequiredDocuments] = useState<
    RequiredDocument[]
  >([]);
 
  // Store multiple uploaded documents
  const [applicationDocuments, setApplicationDocuments] = useState<
    ApplicationDocument[]
  >([]);
 
  const [busy, setBusy] = useState(false);
 
  const [documentsLoading, setDocumentsLoading] = useState(false);
 
  const [reference, setReference] = useState<string | null>(null);
 
  const [error, setError] = useState("");
 
  /*
   * -----------------------------------------------
   * VALIDATE LOAN + GET MATCHED LENDERS
   * -----------------------------------------------
   */
 
  const handleNext = async () => {
    if (!amount || amount < 25000) {
      setError("Please enter a valid loan amount");
      return;
    }
 
    if (amount > 10000000) {
      setError("Maximum loan amount is ₹1,00,00,000");
      return;
    }
 
    if (!tenure || tenure < 6) {
      setError("Please enter a valid tenure");
      return;
    }
 
    if (tenure > 60) {
      setError("Maximum tenure is 60 months");
      return;
    }
 
    if (!purpose) {
      setError("Please select loan purpose");
      return;
    }
 
    try {
      setError("");
      setBusy(true);
      setStep("validating");
 
      const requestData = {
        amount,
        tenure,
        UserId,
        purpose,
      };
 
      const profileResponse =
        await Borrower.validateLoanProfile(UserId);
 
      // if (
      //   profileResponse.data?.profileCompletion !== 100 ||
      //   !profileResponse.data?.profileVerified
      // ) {
      //   setStep("incomplete");
      //   return;
      // }
 
      const lenderResponse =
        await Borrower.getMatchedLenders(requestData);
 
      if (lenderResponse.status !== true) {
        setError(
          lenderResponse.message || "No matched lenders found"
        );
 
        setStep("details");
        return;
      }
 
      // setLenders(lenderResponse.data || []);
     const matchedLenders: Lender[] = lenderResponse.data || [];

setLenders(matchedLenders);

setSelectedLenders(
  matchedLenders.map((lender) => String(lender.id))
);

setError("");
setStep("lenders");
      // setSelectedLenders([]);
      
 
    } catch (error: any) {
      console.log("Loan validation error ====>", error);
 
      setError(
        error?.message ||
          "Unable to process your loan application"
      );
 
      setStep("details");
 
    } finally {
      setBusy(false);
    }
  };
 
  /*
   * -----------------------------------------------
   * SELECT LENDER
   * -----------------------------------------------
   */
 
  // const handleLenderSelect = (lenderId: string) => {
  //   setSelectedLenders((current) => {
  //     if (current.includes(lenderId)) {
  //       return current.filter((id) => id !== lenderId);
  //     }
 
  //     if (current.length >= 5) {
  //       setError("You can select a maximum of 5 lenders");
  //       return current;
  //     }
 
  //     setError("");
 
  //     return [...current, lenderId];
  //   });
  // };

  const handleLenderSelect = (lenderId: string) => {
  setSelectedLenders((current) => {
    if (current.includes(lenderId)) {
      return current.filter((id) => id !== lenderId);
    }

    setError("");
    return [...current, lenderId];
  });
};
 
  /*
   * -----------------------------------------------
   * REQUIRED DOCUMENTS
   * -----------------------------------------------
   */
 
  const handleContinueToDocuments = async () => {
    if (selectedLenders.length === 0) {
      setError("Please select at least one lender");
      return;
    }
 
    try {
      setError("");
      setDocumentsLoading(true);
 
      const entityType = entityTypeFromStore?.toUpperCase();
      
      const requestData = {
        role: activeRole.toUpperCase(),
        entityType,
 
        profileCategory:
          entityType === "INDIVIDUAL"
            ? "OCCUPATION_CATEGORIES"
            : "LEGAL_ENTITY_CATEGORIES",
 
        profileValue:
          entityType === "INDIVIDUAL"
            ? profileFields?.occupation?.toUpperCase()
            : profileFields?.orgType?.toUpperCase(),
 
        purposeCategory: "LOAN_PURPOSES",
        purpose: purpose,
      };
 
      const requiredResponse =
        await Profile.getRequiredDocuments(requestData);
 
      if (requiredResponse.status !== true) {
        setError(
          requiredResponse.message ||
            "Unable to load required documents"
        );
        return;
      }
 
      const requiredDocs = requiredResponse.data || [];
 
      // No profile documents. Every document must be uploaded here.
      setRequiredDocuments(requiredDocs);
      setApplicationDocuments([]);
 
      setStep("documents");
 
    } catch (error: any) {
      console.log("Required documents error ====>", error);
 
      setError(
        error?.message ||
          "Unable to load required documents"
      );
 
    } finally {
      setDocumentsLoading(false);
    }
  };
 
  /*
   * -----------------------------------------------
   * UPLOAD DOCUMENT
   * -----------------------------------------------
   */
 
  const handleDocumentUpload = (
    document: RequiredDocument,
    file: File
  ) => {
    setError("");
 
    const uploadedDocument: ApplicationDocument = {
      documentId: `TEMP-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 9)}`,
 
      documentType: document.documentType,
      fileName: file.name,
      source: "application",
    };
 
    // Add every uploaded file without overwriting previous files
    setApplicationDocuments((current) => [
      ...current,
      uploadedDocument,
    ]);
  };
 
  /*
   * -----------------------------------------------
   * REMOVE APPLICATION DOCUMENT
   * -----------------------------------------------
   */
 
  const handleDocumentRemove = (documentId: string) => {
    setApplicationDocuments((current) =>
      current.filter(
        (document) => document.documentId !== documentId
      )
    );
  };
 
  /*
   * -----------------------------------------------
   * MISSING DOCUMENTS
   * -----------------------------------------------
   */
 
  const missingDocuments = useMemo(() => {
    return requiredDocuments.filter(
      (document) =>
        document.required &&
        !applicationDocuments.some(
          (uploaded) =>
            uploaded.documentType === document.documentType
        )
    );
  }, [requiredDocuments, applicationDocuments]);
 
  /*
   * -----------------------------------------------
   * SUBMIT APPLICATION
   * -----------------------------------------------
   */
 
  const handleApply = async () => {
    if (missingDocuments.length > 0) {
      setError(
        "Please provide all required documents before submitting."
      );
 
      return;
    }
 
    try {
      setError("");
      setBusy(true);
 
      // Get all uploaded document IDs
      const documents = applicationDocuments.map(
        (document) => document.documentId
      );
 
      const requestData = {
        UserId,
        amount,
        tenure,
        purpose,
 
        lenders: selectedLenders.map((lenderId) => {
          const lender = lenders.find(
            (item) => String(item.id) === String(lenderId)
          );
 
          if (!lender) {
            throw new Error(`Lender ${lenderId} not found`);
          }
 
          return {
            lenderId: lender.id,
            amount: amount,
            tenure: tenure,
            emi: lender.emi,
            expiresAt: lender.expiresAt,
            processingFee: String(lender.processingFee)
              .replace("%", "")
              .trim(),
            rate: lender.rate,
            totalPayable: lender.totalPayable,
          };
        }),
 
        documents,
      };
 
      console.log(
        "Submit loan application data ====>",
        requestData
      );
 
      const response =
        await Borrower.submitLoanApplication(requestData);
 
      if (response.status === true) {
        setReference(response.data?.reference || null);
 
        setStep("success");
      } else {
        setError(
          response.message || "Failed to submit application"
        );
      }
 
    } catch (error: any) {
      console.log(
        "Submit loan application error ====>",
        error
      );
 
      setError(
        error?.message || "Failed to submit application"
      );
 
    } finally {
      setBusy(false);
    }
  };
 
  /*
   * -----------------------------------------------
   * RESET APPLICATION
   * -----------------------------------------------
   */
 
  const handleApplyAnother = () => {
    setStep("details");
    setReference(null);
    setSelectedLenders([]);
    setLenders([]);
    setRequiredDocuments([]);
    setApplicationDocuments([]);
    setError("");
  };
 
  /*
   * -----------------------------------------------
   * RENDER
   * -----------------------------------------------
   */
 
  // if (step === "validating") {
  //   return <ApplyValidating />;
  // }
 
  if (step === "incomplete") {
    return (
      <ApplyIncomplete
        onCompleteProfile={() => {
          // navigate to profile
        }}
      />
    );
  }
 
  if (step === "success") {
    return (
      <ApplySuccess
        reference={reference}
        onApplyAnother={handleApplyAnother}
      />
    );
  }
 
  if (step === "documents") {
    return (
      <RequiredDocuments
        requiredDocuments={requiredDocuments}
        applicationDocuments={applicationDocuments}
        missingDocuments={missingDocuments}
        amount={amount}
        tenure={tenure}
        purpose={purpose}
        selectedLenders={selectedLenders}
        busy={busy}
        error={error}
        onUpload={handleDocumentUpload}
        onRemove={handleDocumentRemove}
        onBack={() => {
          setStep("lenders");
          setError("");
        }}
        onSubmit={handleApply}
      />
    );
  }
 
    if (step === "lenders") {
  return (
    <BankDetails
      amount={amount}
      tenure={tenure}
      purpose={purpose}
      error={error}
      documentsLoading={documentsLoading}
        setError={setError}
 
 
      accountHolder={accountHolder}
      accountNumber={accountNumber}
      ifsc={ifsc}
      bankName={bankName}
 
      onAccountHolderChange={setAccountHolder}
      onAccountNumberChange={setAccountNumber}
      onIfscChange={setIfsc}
      onBankNameChange={setBankName}
 
      onContinue={handleContinueToDocuments}
      onBack={() => {
        setStep("details");
        setError("");
      }}
    />
    );
  }
 
  return (
   <LoanDetails
  amount={amount}
  tenure={tenure}
  entity={entityTypeFromStore?.toLowerCase() === "individual" ? "individual" : "organization"}
  purpose={purpose}
  error={error}
  busy={busy}
  onAmountChange={setAmount}
  onTenureChange={setTenure}
  onPurposeChange={setPurpose}
  onNext={handleNext}
/>
  );
}
 
function Apply() {
  useEffect(() => {
    document.title = "Apply for a loan — Kreditly";
  }, []);
 
  return (
    <ProfileProgress feature="Applying for a loan">
      <ApplyPage />
    </ProfileProgress>
  );
}
 
export default Apply;