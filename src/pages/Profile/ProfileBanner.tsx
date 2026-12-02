import { Check, FileText } from "lucide-react";

import { Card, Meter } from "@/CoreComponents/primitives";

import type { SectionDef } from "@/StaticData/CommonData/profile";
import { useAppSelector } from "@/Store/hooks";
import { useProfileCompletionContext } from "@/Store/Context/ProfileCompletionContext";

interface ProfileBannerProps {
  sections?: SectionDef[];
  currentStep?: number;
  totalSteps?: number;
}

export default function ProfileBanner({
  sections = [],
  currentStep = 0,
  totalSteps = sections.length + 1,
}: ProfileBannerProps) {
  const { completion, loading } = useAppSelector((state) => state.profile);

  const percentage = completion?.percentage ?? 0;

  return (
    <div className="space-y-4">

      {/* Profile completion */}
      <Card className="p-6">
        <div className="space-y-5">

          {/* Header */}
          <div className="flex items-start justify-between gap-4">

            <div>
              <h2 className="text-xl font-semibold">
                Complete your profile
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Complete the required information
                to continue with Kreditly.
              </p>
            </div>

            <div className="text-right">

              <p className="text-2xl font-bold">
                {loading
                  ? "--"
                  : `${percentage}%`}
              </p>

              <p className="text-xs text-muted-foreground">
                completed
              </p>

            </div>

          </div>

          {/* Progress */}
          <Meter
            value={percentage}
            className="h-2"
          />

          {/* Section status */}
          {completion && (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">

              <StatusItem
                label="Basic Info"
                status={completion.basicInfo?.status}
              />

              <StatusItem
                label="KYC"
                status={completion.kyc?.status}
              />

              <StatusItem
                label="Financial"
                status={completion.financial?.status}
              />

              <StatusItem
                label="Bank"
                status={completion.bankDetails?.status}
              />

              <StatusItem
                label="Documents"
                status={completion.documents?.status}
              />

            </div>
          )}

        </div>
      </Card>

      {/* Step indicator */}
      {sections.length > 0 && (
        <StepIndicator
          sections={sections}
          currentStep={currentStep}
          totalSteps={totalSteps}
        />
      )}

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Step Indicator                                                             */
/* -------------------------------------------------------------------------- */

export function StepIndicator({
  sections,
  currentStep,
  totalSteps,
}: {
  sections: SectionDef[];
  currentStep: number;
  totalSteps: number;
}) {
  const {
    completion,
  } = useProfileCompletionContext();

  /*
   * IMPORTANT:
   *
   * Your API order is:
   *
   * basicInfo
   * kyc
   * financial
   * bankDetails
   * documents
   *
   * Your UI sections may have:
   *
   * user
   * entity
   * kyc
   * financial
   * bank
   *
   * Therefore don't directly use completionStatus[index].
   */

  const statusByStep = [
    completion?.basicInfo?.status,
    completion?.kyc?.status,
    completion?.financial?.status,
    completion?.bankDetails?.status,
    completion?.documents?.status,
  ];

  return (
    <Card className="p-4">

      <div className="flex items-center">

        {Array.from({
          length: totalSteps,
        }).map((_, index) => {

          const isCurrent =
            index === currentStep;

          const isDocuments =
            index === sections.length;

          const status =
            statusByStep[index];

          const isCompleted =
            status?.toLowerCase() === "completed";

          const label =
            isDocuments
              ? "Documents"
              : sections[index]?.label ?? "";

          return (
            <div
              key={`${label}-${index}`}
              className="flex min-w-0 flex-1 items-center"
            >

              {/* Circle */}
              <div className="flex min-w-0 flex-col items-center">

                <div
                  className={[
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold",
                    isCompleted
                      ? "border-primary bg-primary text-primary-foreground"
                      : isCurrent
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground",
                  ].join(" ")}
                >

                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : isDocuments && isCurrent ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    index + 1
                  )}

                </div>

                <span
                  className={[
                    "mt-2 hidden max-w-24 truncate text-center text-[11px] sm:block",
                    isCurrent || isCompleted
                      ? "font-medium text-foreground"
                      : "text-muted-foreground",
                  ].join(" ")}
                >
                  {label}
                </span>

              </div>

              {/* Connector */}
              {index < totalSteps - 1 && (
                <div
                  className={[
                    "mx-2 h-0.5 flex-1",
                    isCompleted
                      ? "bg-primary"
                      : "bg-border",
                  ].join(" ")}
                />
              )}

            </div>
          );
        })}

      </div>

      {/* Mobile label */}
      <div className="mt-3 text-center text-xs text-muted-foreground sm:hidden">
        {currentStep === sections.length
          ? "Documents"
          : sections[currentStep]?.label}
      </div>

    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Status Item                                                                */
/* -------------------------------------------------------------------------- */

function StatusItem({
  label,
  status,
}: {
  label: string;
  status?: string;
}) {
  const completed =
    status?.toLowerCase() === "completed";

  return (
    <div className="rounded-lg border p-3">

      <div className="flex items-center justify-between gap-2">

        <span className="text-sm">
          {label}
        </span>

        <span
          className={
            completed
              ? "text-xs font-medium text-green-600"
              : "text-xs font-medium text-orange-600"
          }
        >
          {completed
            ? "Completed"
            : "Pending"}
        </span>

      </div>

    </div>
  );
}