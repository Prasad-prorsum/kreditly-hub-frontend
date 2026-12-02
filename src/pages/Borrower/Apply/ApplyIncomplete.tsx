import { Card } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface ApplyIncompleteProps {
  onCompleteProfile: () => void;
}

export function ApplyIncomplete({
  onCompleteProfile,
}: ApplyIncompleteProps) {
  return (
    <div className="mx-auto max-w-xl">
      <Card className="text-center">
        <h2 className="text-xl font-semibold text-foreground">
          Complete your profile
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Your profile must be verified before you can
          apply for a loan.
        </p>

        <Button
          className="mt-6"
          // onClick={onCompleteProfile}
        >
          <Link to="/app/profile">
          Complete profile</Link>
        </Button>
      </Card>
    </div>
  );
}