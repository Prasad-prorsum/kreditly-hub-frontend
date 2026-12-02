
import type { ReactNode } from "react";

interface ExpiredOfferCardProps {
  expired: boolean;
  status?: string;
  children: ReactNode;
}

export function ExpiredOfferCard({
  expired,
  status,
  children,
}: ExpiredOfferCardProps) {
  const isSigned = status?.toUpperCase() === "SIGNED";

  const showRibbon = isSigned || expired;

  return (
    <div className="relative h-full">
      {children}

      {showRibbon && (
        <div className="pointer-events-none absolute right-0 top-0 z-30 h-36 w-36 overflow-hidden">
          <div
            className={`absolute -right-[46px] top-[28px] flex h-9 w-48 rotate-45 items-center justify-center text-xs font-extrabold tracking-[2px] text-white shadow-lg ${
              isSigned
                ? "bg-gradient-to-r from-green-600 via-green-500 to-green-700"
                : "bg-gradient-to-r from-red-600 via-red-500 to-red-700"
            }`}
          >
            {isSigned ? "APPROVED" : "EXPIRED"}
          </div>
        </div>
      )}
    </div>
  );
}
