import type { ReactNode } from "react";

import { Link } from "react-router-dom";

import { AlertTriangle } from "lucide-react";

import { useSession } from "@/Store/session";

import { Meter } from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/Store/hooks";

interface ProfileProgressProps {
  feature: string;
  children: ReactNode;
}

export function ProfileProgress({
  feature,
  children,
}: ProfileProgressProps) {
  const { session } = useSession();
  const { completion, loading } = useAppSelector((state) => state.profile);

  if (!session?.activeRole) {
    return null;
  }

  if (loading) {
    return (
      <div className="surface-card mx-auto max-w-2xl p-6 sm:p-8">
        <p className="text-sm text-muted-foreground">
          Checking profile completion...
        </p>
      </div>
    );
  }

  const percentage =
    completion?.percentage ?? 0;

  /*
   * Profile is complete only when API says 100%.
   */
  if (percentage >= 100) {
    return <>{children}</>;
  }

  const sections = [
    {
      label: "Basic Information",
      status: completion?.basicInfo?.status,
    },
    {
      label: "KYC",
      status: completion?.kyc?.status,
    },
    {
      label: "Financial Information",
      status: completion?.financial?.status,
    },
    {
      label: "Bank Details",
      status: completion?.bankDetails?.status,
    },
    {
      label: "Documents",
      status: completion?.documents?.status,
    },
  ];

  const missing =
    sections.filter(
      (section) =>
        section.status?.toLowerCase() !==
        "completed"
    );

  return (
    <div className="surface-card mx-auto max-w-2xl p-6 sm:p-8">

      <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-warning-soft text-warning">
        <AlertTriangle className="h-5 w-5" />
      </span>

      <h2 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
        Complete your {session.activeRole} profile to continue
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        {feature} requires a complete profile.
        You're currently at {percentage}%.
      </p>

      {/* Progress */}
      <div className="mt-5 space-y-3">

        <div>
          <div className="flex items-center justify-between text-sm">

            <span className="font-medium text-foreground">
              Profile completion
            </span>

            <span className="text-muted-foreground">
              {percentage}%
            </span>

          </div>

          <div className="mt-1.5">
            <Meter
              value={percentage}
              tone="warning"
            />
          </div>
        </div>

      </div>

      {/* Missing sections */}
      {missing.length > 0 && (
        <div className="mt-5">

          <p className="mb-2 text-sm font-medium text-foreground">
            Remaining sections:
          </p>

          <ul className="space-y-1.5 text-sm text-muted-foreground">

            {missing.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-warning" />

                {item.label}
              </li>
            ))}

          </ul>

        </div>
      )}

      <Button
        asChild
        className="mt-6 w-full sm:w-auto"
      >
        <Link to="/app/profile">
          Complete profile →
        </Link>
      </Button>

    </div>
  );
}