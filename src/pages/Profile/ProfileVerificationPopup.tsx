
import type { ReactNode } from "react";

import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

import { useSession } from "@/Store/session";

import { Button } from "@/components/ui/button";
import { useProfileCompletion } from "./useProfileCompletion";

interface ProfileVerificationProps {
  feature: string;
  children: ReactNode;
}

export function ProfileVerification({
  feature,
  children,
}: ProfileVerificationProps) {
  const { session } = useSession();

  /*
   * TEMPORARY STATIC STATUS
   *
   * Later this will come from the backend / AI verification API.
   */
const {verification,verificationLoading} = useProfileCompletion(session?.userId);

  if (!session?.activeRole) {
    return null;
  }

  /*
   * Profile is verified.
   * Show the existing Credit / Compare screen.
   */
  if (verification?.status === "VERIFIED") {
    return <>{children}</>;
  }

  /*
   * Profile is not verified yet.
   * Show verification screen.
   */
  return (
    <div className="surface-card mx-auto max-w-2xl p-6 sm:p-8">

      <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-warning-soft text-warning">
        <AlertTriangle className="h-5 w-5" />
      </span>

      <h2 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
        Profile submitted for verification
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Your {session.activeRole} profile has been successfully submitted
        and is currently under AI verification.
      </p>

      {/* Verification Status */}
      <div className="mt-5 space-y-3">

        <div>
          <div className="flex items-center justify-between text-sm">

            <span className="font-medium text-foreground">
              Verification status
            </span>

            <span className="text-muted-foreground">
              Under review
            </span>

          </div>

          <div className="mt-1.5 rounded-lg bg-warning-soft p-4">
            <p className="text-sm text-muted-foreground">
              Our AI verification system is reviewing the information
              and documents submitted in your profile.
            </p>
          </div>
        </div>

      </div>

      {/* What happens next */}
      <div className="mt-5">

        <p className="mb-2 text-sm font-medium text-foreground">
          What happens next?
        </p>

        <ul className="space-y-1.5 text-sm text-muted-foreground">

          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-warning" />
            Your profile is being verified
          </li>

          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-warning" />
            Your submitted documents are being validated
          </li>

          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-warning" />
            Access will be enabled after successful verification
          </li>

        </ul>

      </div>

      <Button
        asChild
        className="mt-6 w-full sm:w-auto"
      >
        <Link to="/app/profile">
          View profile →
        </Link>
      </Button>

    </div>
  );
}