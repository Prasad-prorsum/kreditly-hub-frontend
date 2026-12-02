import { useEffect } from "react";
import { BorrowerDashboard } from "../Borrower/BorrowerDashboard";
import { LenderDashboard } from "../Lender/LenderDashboard";
import { useSession } from "@/Store/session";

function DashboardPage() {
  const { session } = useSession();

  useEffect(() => {
    document.title = "Dashboard — Kreditly";
  }, []);

  if (!session?.activeRole) return null;

  return session.activeRole === "borrower"
    ? <BorrowerDashboard />
    : <LenderDashboard />;
}

export default DashboardPage;