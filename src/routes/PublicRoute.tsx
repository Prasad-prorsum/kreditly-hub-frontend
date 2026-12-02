import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "@/Store/session";

interface PublicRouteProps {
  children?: React.ReactNode;
}

/**
 * Route guard for public-only / guest screens (e.g. login/register).
 * If ALREADY logged in: immediately redirects to /app (no login screen shown).
 */
export function PublicRoute({ children }: PublicRouteProps) {
  const { isAuthenticated } = useSession();

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

export default PublicRoute;

