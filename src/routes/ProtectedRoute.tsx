import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "@/Store/session";
import type { Role } from "@/StaticData/static-data";

interface ProtectedRouteProps {
  allowedRoles?: Role | Role[];
  children?: React.ReactNode;
}

/**
 * Route guard that ensures:
 * 1. User is authenticated (if not -> redirect to /login).
 * 2. User has the allowed role (if allowedRoles specified and role doesn't match -> redirect to /app).
 */
export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { isAuthenticated, activeRole, session } = useSession();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const currentRole = activeRole || session?.activeRole;

  if (allowedRoles) {
    const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (currentRole && !rolesArray.includes(currentRole)) {
      return <Navigate to="/app" replace />;
    }
  }

  return children ? <>{children}</> : <Outlet />;
}

export default ProtectedRoute;

