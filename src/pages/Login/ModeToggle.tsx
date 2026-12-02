import { cn } from "@/Styles/utils";
import type { Mode } from "./BrandPanel";

interface ModeToggleProps {
  mode: Mode;
  onSwitch: (mode: Mode) => void;
}

export function ModeToggle({ mode, onSwitch }: ModeToggleProps) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
      {(["login", "register"] as Mode[]).map((m) => (
        <button
          key={m}
          onClick={() => onSwitch(m)}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition",
            mode === m
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {m === "login" ? "Login" : "Register"}
        </button>
      ))}
    </div>
  );
}