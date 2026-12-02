// components/kreditly/role-selection.tsx

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import {
  HandCoins,
  Sparkles,
  Users,
} from "lucide-react";

import { cn } from "@/Styles/utils";

import type { Role } from "@/StaticData/static-data";

interface RoleSelectionProps {
  open: boolean;
  identifier?: string;
  selectedRole: Role | null;
  onRoleSelect: (role: Role) => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

function RoleCard({
  role,
  icon: Icon,
  title,
  body,
  selected,
  onSelect,
}: {
  role: Role;
  icon: typeof HandCoins;
  title: string;
  body: string;
  selected: boolean;
  onSelect: (r: Role) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(role)}
      className={cn(
        "rounded-xl border p-4 text-left transition-colors",
        selected
          ? "border-primary bg-primary-soft"
          : "border-border hover:bg-muted"
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5",
          selected
            ? "text-primary"
            : "text-muted-foreground"
        )}
      />

      <p className="mt-3 text-sm font-semibold text-foreground">
        {title}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {body}
      </p>
    </button>
  );
}

export function RoleSelection({
  open,
  identifier = "user",
  selectedRole,
  onRoleSelect,
  onConfirm,
  isLoading = false,
}: RoleSelectionProps) {
  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            How do you want to use Kreditly?
          </DialogTitle>

          <DialogDescription>
            Choose how you want to use your Kreditly
            account. You can enable the other role
            later from the role switcher.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <RoleCard
            role="borrower"
            icon={HandCoins}
            title="Borrower"
            body="Apply for loans, compare offers and manage repayments."
            selected={
              selectedRole === "borrower"
            }
            onSelect={onRoleSelect}
          />

          <RoleCard
            role="lender"
            icon={Sparkles}
            title="Lender"
            body="Browse opportunities, fund borrowers and track returns."
            selected={
              selectedRole === "lender"
            }
            onSelect={onRoleSelect}
          />
        </div>

        <div className="rounded-xl border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
          <Users className="mb-1 h-4 w-4 text-primary" />

          Want both? Create one role now — enabling
          the second only needs an OTP, and documents
          you've already verified carry over.
        </div>

        <Button
          className="w-full"
          disabled={
            !selectedRole || isLoading
          }
          onClick={onConfirm}
        >
          {isLoading
            ? "Creating..."
            : "Continue"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}