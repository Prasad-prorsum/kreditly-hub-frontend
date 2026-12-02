import { Link } from "react-router-dom";
import { ArrowLeftRight, LogOut, X } from "lucide-react";
import { cn } from "@/Styles/utils";
import { useSession } from "@/Store/session";
import { completionFor } from "@/StaticData/CommonData/profile";
import type { Role } from "@/StaticData/static-data";
import { Logo, Meter } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";

interface NavItem {
  to: string;
  label: string;
  icon: any;
}

const BORROWER_NAV: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/apply", label: "Apply for loan", icon: HandCoins },
  { to: "/app/applications", label: "My applications", icon: ClipboardList },
  { to: "/app/offers", label: "Loan offers", icon: FileText },
  { to: "/app/compare", label: "Compare offers", icon: Scale },
  { to: "/app/credit", label: "Credit / eligibility", icon: Gauge },
  { to: "/app/loans", label: "Active loans", icon: Wallet },
  { to: "/app/repayments", label: "Repayments / EMI", icon: Repeat2 },
];

const LENDER_NAV: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/opportunities", label: "Browse opportunities", icon: Sparkles },
  { to: "/app/matched", label: "Matched borrowers", icon: Users },
  { to: "/app/portfolio", label: "My portfolio", icon: BriefcaseBusiness },
  { to: "/app/returns", label: "Returns", icon: CircleDollarSign },
  { to: "/app/analytics", label: "Risk & analytics", icon: PieChart },
];

const COMMON_NAV: NavItem[] = [
  { to: "/app/profile", label: "Profile", icon: User },
  { to: "/app/notifications", label: "Notifications", icon: Bell },
  { to: "/app/transactions", label: "Transactions", icon: Receipt },
  { to: "/app/support", label: "Support", icon: LifeBuoy },
];

// Import all icons at the top
import {
  LayoutDashboard,
  HandCoins,
  ClipboardList,
  FileText,
  Scale,
  Gauge,
  Wallet,
  Repeat2,
  Sparkles,
  Users,
  BriefcaseBusiness,
  CircleDollarSign,
  PieChart,
  User,
  Bell,
  Receipt,
  LifeBuoy,
} from "lucide-react";

import { useAppSelector } from "@/Store/hooks";

interface SidebarProps {
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  onSwitchRole: (role: Role) => void;
  onSignOut: () => void;
}

export function Sidebar({ isMobile, isOpen, onClose, onSwitchRole, onSignOut }: SidebarProps) {
  const { session } = useSession();
  const profileCompletion = useAppSelector((state) => state.profile.completion);

  if (!session || !session.activeRole) return null;

  const role = session.activeRole;
  const percent = profileCompletion?.percentage ?? 0;
  const roleNav = role === "borrower" ? BORROWER_NAV : LENDER_NAV;
  const otherRole: Role = role === "borrower" ? "lender" : "borrower";

  const isActive = (to: string) => {
    const { pathname } = window.location;
    return to === "/app" ? pathname === "/app" : pathname.startsWith(to);
  };

  const NavList = () => (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
      <div>
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {role === "borrower" ? "Borrower" : "Lender"}
        </p>
        <ul className="space-y-1">
          {roleNav.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.to)
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Common
        </p>
        <ul className="space-y-1">
          {COMMON_NAV.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.to)
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto space-y-3 px-1">
         {percent < 100 && (
        <div className="rounded-xl border border-border p-3">
          
          <div className="flex items-center justify-between text-xs">
            
            <span className="font-medium text-foreground">Profile completion</span>
            <span className="text-muted-foreground">{percent}%</span>
          </div>
          <div className="mt-2">
            <Meter value={percent} tone={percent === 100 ? "success" : "warning"} />
          </div>
          
            <Link
              to="/app/profile"
              onClick={onClose}
              className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
            >
              Complete profile →
            </Link>
          
        </div>)}
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => {
            onClose?.();
            onSwitchRole(otherRole);
          }}
        >
          <ArrowLeftRight className="h-4 w-4" />
          Switch to {otherRole}
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground"
          onClick={onSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </nav>
  );

  // Mobile sidebar
  if (isMobile) {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-40 lg:hidden">
        <button
          aria-label="Close menu"
          className="absolute inset-0 bg-foreground/30"
          onClick={onClose}
        />
        <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar shadow-float">
          <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
            <Logo />
            <button onClick={onClose} aria-label="Close">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
          <NavList />
        </div>
      </div>
    );
  }

  // Desktop sidebar
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-16 items-center  border-sidebar-border px-5">
        <Logo />
      </div>
      <NavList />
    </aside>
  );
}