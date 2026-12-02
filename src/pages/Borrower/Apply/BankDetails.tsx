
import { useEffect, useState } from "react";

import { Borrower, Profile } from "@/AxiosService/Apiservice";
import { currency } from "@/StaticData/static-data";
import { useSession } from "@/Store/session";

import { Card, PageHeader } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BankDetailsProps {
  amount: number;
  tenure: number;
  purpose: string;
  error: string;
  documentsLoading: boolean;
  setError: (error: string) => void;

  accountHolder: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;

  onAccountHolderChange: (value: string) => void;
  onAccountNumberChange: (value: string) => void;
  onIfscChange: (value: string) => void;
  onBankNameChange: (value: string) => void;

  onContinue: () => void;
  onBack: () => void;
}

export function BankDetails({
  amount,
  tenure,
  purpose,
  error,
  documentsLoading,
  setError,

  accountHolder,
  accountNumber,
  ifsc,
  bankName,

  onAccountHolderChange,
  onAccountNumberChange,
  onIfscChange,
  onBankNameChange,

  onContinue,
  onBack,
}: BankDetailsProps) {
  const { session, userId: currentUserId } = useSession();

  const UserId = currentUserId || session?.userId;

  const [isExistingBankDetails, setIsExistingBankDetails] =
    useState(false);

  const [loadingBankDetails, setLoadingBankDetails] =
    useState(false);

  const [savingBankDetails, setSavingBankDetails] =
    useState(false);

  // -----------------------------------------------
  // GET EXISTING BANK DETAILS
  // -----------------------------------------------

  useEffect(() => {
    const fetchBankDetails = async () => {
      if (!UserId) return;

      try {
        setLoadingBankDetails(true);
        setError("");

        const response = await Profile.getBankDetails(UserId);

        if (response.status === true && response.data) {
          // Handles either a direct object or nested API data.
          const bankData = response.data.data ?? response.data;

          if (
            bankData.accountHolder ||
            bankData.accountNumber ||
            bankData.ifsc ||
            bankData.bankName
          ) {
            onAccountHolderChange(bankData.accountHolder || "");
            onAccountNumberChange(bankData.accountNumber || "");
            onIfscChange(bankData.ifsc || "");
            onBankNameChange(bankData.bankName || "");

            setIsExistingBankDetails(true);
          } else {
            setIsExistingBankDetails(false);
          }
        }
      } catch (error: any) {
        console.log("Get bank details error:", error);

        setError(
          error?.data?.message ||
          error?.message ||
          "Unable to fetch bank details"
        );
      } finally {
        setLoadingBankDetails(false);
      }
    };

    fetchBankDetails();
  }, [UserId]);

  // -----------------------------------------------
  // VALIDATE BANK DETAILS
  // -----------------------------------------------

  const validateBankDetails = () => {
    if (!accountHolder.trim()) {
      setError("Please enter account holder name.");
      return false;
    }

    if (!/^[a-zA-Z\s.]+$/.test(accountHolder.trim())) {
      setError("Please enter a valid account holder name.");
      return false;
    }

    if (!accountNumber.trim()) {
      setError("Please enter account number.");
      return false;
    }

    if (!/^\d{9,18}$/.test(accountNumber.trim())) {
      setError("Please enter a valid account number.");
      return false;
    }

    if (!ifsc.trim()) {
      setError("Please enter IFSC code.");
      return false;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase())) {
      setError("Please enter a valid IFSC code.");
      return false;
    }

    if (!bankName.trim()) {
      setError("Please enter bank name.");
      return false;
    }

    setError("");
    return true;
  };

  // -----------------------------------------------
  // SAVE BANK DETAILS
  // -----------------------------------------------

  const handleSaveBankDetails = async () => {
    if (!validateBankDetails()) return;

    if (!UserId) {
      setError("User ID not found. Please log in again.");
      return;
    }

    try {
      setSavingBankDetails(true);
      setError("");

      const payload = {
        accountHolder: accountHolder.trim(),
        accountNumber: accountNumber.trim(),
        ifsc: ifsc.trim().toUpperCase(),
        bankName: bankName.trim(),
      };

      let response;

      if (isExistingBankDetails) {
        // Existing bank details: UPDATE using PUT
        response = await Profile.updateBankDetails(
          UserId,
          payload
        );
      } else {
        // New bank details: CREATE using POST
        response = await Profile.createBankDetails(
          payload,
          UserId
        );
      }

      if (response.status !== true) {
        setError(
          response.message || "Unable to save bank details"
        );
        return;
      }

      setIsExistingBankDetails(true);

      // Continue to Required Documents only after successful save
      onContinue();

    } catch (error: any) {
      console.log("Save bank details error:", error);

      const backendData =
        error?.data ||
        error?.originalError?.response?.data ||
        error?.response?.data;

      setError(
        backendData?.message ||
        error?.message ||
        "Unable to save bank details"
      );
    } finally {
      setSavingBankDetails(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Bank Details"
        subtitle="Provide your bank account details for verification and loan disbursement."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="space-y-5">

            {loadingBankDetails ? (
              <p className="text-sm text-muted-foreground">
                Loading bank details...
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <Label>Account holder name</Label>
                  <Input
                    type="text"
                    value={accountHolder}
                    onChange={(e) =>
                      onAccountHolderChange(e.target.value)
                    }
                    className="mt-2"
                    placeholder="Enter account holder name"
                  />
                </div>

                <div>
                  <Label>Account number</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={accountNumber}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!/^\d{0,18}$/.test(value)) return;
                      onAccountNumberChange(value);
                    }}
                    className="mt-2"
                    placeholder="Enter account number"
                  />
                </div>

                <div>
                  <Label>IFSC code</Label>
                  <Input
                    type="text"
                    value={ifsc}
                    onChange={(e) =>
                      onIfscChange(e.target.value.toUpperCase())
                    }
                    className="mt-2 uppercase"
                    placeholder="e.g. HDFC0000123"
                    maxLength={11}
                  />
                </div>

                <div>
                  <Label>Bank name</Label>
                  <Input
                    type="text"
                    value={bankName}
                    onChange={(e) =>
                      onBankNameChange(e.target.value)
                    }
                    className="mt-2"
                    placeholder="Enter bank name"
                  />
                </div>

              </div>
            )}

            {error && (
              <p className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <Button
                variant="outline"
                onClick={onBack}
                disabled={savingBankDetails}
              >
                Back
              </Button>

              <Button
                onClick={handleSaveBankDetails}
                disabled={
                  documentsLoading ||
                  loadingBankDetails ||
                  savingBankDetails
                }
              >
                {savingBankDetails
                  ? "Saving..."
                  : "Continue"}
              </Button>
            </div>

          </div>
        </Card>

        <Card className="h-fit">
          <p className="text-sm font-semibold text-foreground">
            Loan summary
          </p>

          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Amount" value={currency(amount)} />
            <Row label="Tenure" value={`${tenure} months`} />
            <Row label="Purpose" value={purpose} />
          </dl>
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
