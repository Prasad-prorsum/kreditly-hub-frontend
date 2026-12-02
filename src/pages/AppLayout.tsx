// AppLayout.tsx
import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useSession } from "@/Store/session";
import { useProfileData } from "@/Store/useProfileData";
import type { Role } from "@/StaticData/static-data";

import { RoleSelection } from "./Login/RoleSelection";
import { AppShell } from "./Dashboard/AppShell";

function AppLayout() {
  const { session, addRole } = useSession();
  const navigate = useNavigate();
  const [choice, setChoice] = useState<Role | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Initialize and load Redux profile data when logged in
  useProfileData(session?.userId);

  useEffect(() => {
    document.title = "Kreditly platform";
  }, []);

  if (!session) {
    return null;
  }

  const needsRole = session.roles.length === 0 || !session.activeRole;

  const handleRoleConfirm = async () => {
    if (!choice) return;
    setIsCreating(true);
    await addRole(choice);
    setIsCreating(false);
  };

  return (
    <>
      {!needsRole && (
        <AppShell>
          <Outlet />
        </AppShell>
      )}

      <RoleSelection
        open={needsRole}
        identifier={session.username || session.identifier}
        selectedRole={choice}
        onRoleSelect={setChoice}
        onConfirm={handleRoleConfirm}
        isLoading={isCreating}
      />
    </>
  );
}

export default AppLayout;