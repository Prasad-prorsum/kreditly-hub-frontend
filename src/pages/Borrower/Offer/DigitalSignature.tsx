import { useSession } from "@/Store/session";
import { useState } from "react";
import { Borrower } from "@/AxiosService/Apiservice";
import { Card } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function DigitalSignature({ offer, onSuccess }) {

  const { session, userId: currentUserId } = useSession();

  const UserId = currentUserId || session?.userId;

  const [agree, setAgree] = useState(false);
  const [signing, setSigning] = useState(false);

  const handleSignAndSubmit = async () => {
    if (!agree) {
      toast.error("Please accept the loan agreement.");
      return;
    }

    try {
      setSigning(true);

      const payload = {
        documentId: "DOC005",
        signedDocument: "loan-agreement-signed.pdf",
      };

      console.log("Digital signature request:", {
        offerId: offer.id,
        payload,
      });

      const response = await Borrower.signDigitalDocument(
  offer.id,
  payload,
  UserId
);

      console.log("Digital signature response:", response);

      if (response?.status) {
        toast.success("Digital signature submitted successfully.");
        onSuccess(response);
      } else {
        toast.error(response?.message || "Unable to sign the document.");
      }
    } catch (error: any) {
      console.error("Digital signature error:", error);

      toast.error(
        error?.message || "Failed to submit digital signature."
      );
    } finally {
      setSigning(false);
    }
  };

  return (
    <div className="mb-8">
      <Card className="border-primary/20 shadow-md">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-medium text-primary">
              Digital Agreement
            </p>

            <h2 className="mt-1 text-xl font-semibold text-foreground">
              Sign your loan agreement
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Review the agreement details and complete the
              digital signature to proceed with your loan.
            </p>
          </div>

          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">
                  Loan Reference
                </p>
                <p className="mt-1 text-sm font-medium">
                  {offer.reference}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Lender
                </p>
                <p className="mt-1 text-sm font-medium">
                  {offer.lender}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Loan Amount
                </p>
                <p className="mt-1 text-sm font-medium">
                  ₹{offer.amount}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Tenure
                </p>
                <p className="mt-1 text-sm font-medium">
                  {offer.tenure} months
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <h3 className="text-sm font-semibold">
              Loan Agreement
            </h3>

            <div className="mt-3 max-h-48 overflow-y-auto rounded-md bg-muted/40 p-4 text-sm leading-6 text-muted-foreground">
              <p>
                I confirm that I have reviewed the loan
                agreement and the terms associated with this
                loan offer.
              </p>

              <p className="mt-3">
                I authorize Kreditly and the selected lender
                to process this loan application and execute
                the applicable loan documentation.
              </p>

              <p className="mt-3">
                I understand that my digital signature will
                be used to electronically sign the applicable
                loan documents.
              </p>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm font-semibold">
              DigiLocker Digital Signature
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Digital signing must be completed through the
              configured signing provider.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-1 h-4 w-4"
            />

            <label className="text-sm leading-5 text-muted-foreground">
              I have read and agree to the loan agreement
              and authorize the digital signing of this
              document.
            </label>
          </div>

          <Button
            className="w-full"
            disabled={!agree || signing}
            onClick={handleSignAndSubmit}
          >
            {signing ? "Signing document..." : "Sign & Submit"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default DigitalSignature;
