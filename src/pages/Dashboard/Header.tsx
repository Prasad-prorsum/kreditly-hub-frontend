import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Menu } from "lucide-react";

import { useSession } from "@/Store/session";
import { useAppSelector } from "@/Store/hooks";
import { Notification } from "@/AxiosService/Apiservice";

import { Logo, Pill } from "@/CoreComponents/primitives";
import { FaBell } from "react-icons/fa6";
interface HeaderProps {
  onMenuOpen: () => void;
}

export function Header({ onMenuOpen }: HeaderProps) {
  const { session } = useSession();

  const [unreadCount, setUnreadCount] = useState(0);

  const fullName = useAppSelector(
    (state) =>
      state.profile.fields["user.fullName"] ||
      state.profile.fields.fullName
  );

  const userId = session?.userId;

  useEffect(() => {
    if (!userId) {
      setUnreadCount(0);
      return;
    }

    const fetchUnreadCount = async () => {
      try {
        const response =
          await Notification.getUnreadCount(userId);

        const count =
          response?.data?.count ?? 0;

        setUnreadCount(count);
      } catch (error) {
        console.error(
          "Failed to fetch unread notification count:",
          error
        );

        setUnreadCount(0);
      }
    };

    // Initial call
    fetchUnreadCount();

    // Check for newly created notifications
    const interval = setInterval(
      fetchUnreadCount,
      10000
    );

    return () => {
      clearInterval(interval);
    };
  }, [userId]);

  if (!session || !session.activeRole) {
    return null;
  }

  const role = session.activeRole;

  const displayName =
    fullName ||
    session.username ||
    session.identifier ||
    "U";

  return (
    <header
      className="
        sticky top-0 z-20 flex h-16 items-center
        gap-3 border-b border-border
        bg-background/90 px-4 backdrop-blur sm:px-6
      "
    >
      <button
        className="lg:hidden"
        onClick={onMenuOpen}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5 text-foreground" />
      </button>

      <div className="lg:hidden">
        <Logo compact />
      </div>

      <div className="ml-auto flex items-center gap-3">

        <Pill
          tone={
            role === "borrower"
              ? "primary"
              : "info"
          }
        >
          {role === "borrower"
            ? "Borrower mode"
            : "Lender mode"}
        </Pill>

        {session.roles.length === 2 && (
          <Pill
            tone="success"
            className="hidden sm:inline-flex"
          >
            Both roles enabled
          </Pill>
        )}

        {/* Notification */}

      {/* Animated Notification */}
 
<Link
 
  to="/app/notifications"
 
  aria-label={`Notifications, ${unreadCount} unread`}
 
  style={{
 
    position: "relative",
 
    display: "inline-flex",
 
    alignItems: "center",
 
    gap: "4px",
 
    padding: "4px 12px",
 
    borderRadius: "9999px",
 
    backgroundColor: unreadCount > 0 ? "#b9efd8" : "#f3f4f6",
 
    color: unreadCount > 0 ? "#168052" : "#e1b218",
 
    textDecoration: "none",
 
    boxShadow:
 
      unreadCount > 0
 
        ? "0 0 18px rgba(16,185,129,0.35)"
 
        : "none",
 
    animation:
 
      unreadCount > 0
 
        ? "notificationGlow 2s ease-in-out infinite"
 
        : "none",
 
    transition: "all 0.3s ease",
 
  }}
 
>
 
  <style>
 
    {`
 
      @keyframes notificationGlow {
 
        0%, 100% {
 
          box-shadow: 0 0 8px rgba(12, 12, 12, 0.2);
 
        }
 
        50% {
 
          box-shadow: 0 0 22px rgba(16,185,129,0.5);
 
        }
 
      }
 
 
 
      @keyframes notificationBell {
 
        0%, 100% { transform: rotate(0deg) scale(1); }
 
        15% { transform: rotate(18deg) scale(1.1); }
 
        30% { transform: rotate(-16deg) scale(1.1); }
 
        45% { transform: rotate(12deg) scale(1.05); }
 
        60% { transform: rotate(-8deg) scale(1); }
 
        75% { transform: rotate(4deg) scale(1); }
 
      }
 
    `}
 
  </style>
 
 
 
  <FaBell
    style={{
 
      width: "24px",
 
      height: "24px",
 
      flexShrink: 0,
 
      color: unreadCount > 0 ? "#e1b218" : "inherit",
 
      transformOrigin: "top center",
 
      animation:
 
        unreadCount > 0
 
          ? "notificationBell 1.5s ease-in-out infinite"
 
          : "none",
 
    }}
 
  />
 
 
 
  <span
 
    style={{
 
      fontSize: "13px",
 
      fontWeight: 500,
 
      whiteSpace: "nowrap",
 
    }}
 
  >
 
    {unreadCount > 0
 
      ? `You have ${unreadCount} ${
 
          unreadCount === 1 ? "message" : "messages"
 
        }!`
 
      : null}
 
  </span>
 
 
 
  {unreadCount > 0 && (
 
    <span
 
      style={{
 
        position: "absolute",
 
        top: "-6px",
 
        right: "-6px",
 
        minWidth: "20px",
 
        height: "20px",
 
        padding: "0 4px",
 
        borderRadius: "9999px",
 
        backgroundColor: "#ef4444",
 
        color: "#ffffff",
 
        fontSize: "10px",
 
        fontWeight: 700,
 
        display: "flex",
 
        alignItems: "center",
 
        justifyContent: "center",
 
        boxSizing: "border-box",
 
      }}
 
    >
 
      {unreadCount > 99 ? "99+" : unreadCount}
 
    </span>
 
  )}
 
</Link>
        <Link
          to="/app/profile"
          className="
            grid h-9 w-9 place-items-center
            rounded-full bg-primary-soft
            text-sm font-semibold text-primary
          "
        >
          {displayName
            .slice(0, 1)
            .toUpperCase()}
        </Link>
      </div>
    </header>
  );
}