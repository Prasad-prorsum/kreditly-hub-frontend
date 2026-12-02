
import { ArrowRight, Mail } from "lucide-react";

interface SendingOtpPopupProps {
  open: boolean;
}

export function SendingOtpPopup({ open }: SendingOtpPopupProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center "
      role="dialog"
      aria-modal="true"
      aria-labelledby="sending-otp-title"
      aria-describedby="sending-otp-description"
    >
      <div className="w-full max-w-[685px] rounded-xl border border-slate-200/80 bg-white px-6 py-9 text-center shadow-2xl sm:px-10 sm:py-10">
        {/* Animated circular loader */}
        <div className="relative mx-auto mb-6 flex h-[116px] w-[116px] items-center justify-center">
          <svg
            className="absolute inset-0 h-full w-full animate-spin"
            style={{ animationDuration: "2s" }}
            viewBox="0 0 116 116"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="58"
              cy="58"
              r="54"
              stroke="#DCE7FF"
              strokeWidth="7"
            />
            <circle
              cx="58"
              cy="58"
              r="54"
              stroke="#3478F6"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="85 255"
            />
          </svg>

          {/* Mail icon with arrow */}
          <div className="relative flex h-[66px] w-[66px] items-center justify-center rounded-full bg-blue-50">
            <Mail
              className="h-10 w-10 text-blue-500"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="absolute -right-1 bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-white">
              <ArrowRight
                className="h-6 w-6 text-blue-500"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </span>
          </div>
        </div>

        <h2
          id="sending-otp-title"
          className="text-[28px] font-semibold tracking-tight text-slate-800"
        >
          Sending OTP
        </h2>

        <p
          id="sending-otp-description"
          className="mx-auto mt-3 max-w-[370px] text-base leading-6 text-slate-500"
          aria-live="polite"
        >
          Please wait while we send the OTP to your mobile number or email...
        </p>
      </div>
    </div>
  );
}
