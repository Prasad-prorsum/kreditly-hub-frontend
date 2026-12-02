import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Role } from "@/StaticData/static-data";

import {
  getStoredRole,
  getStoredUserId,
  getStoredSession,
  setStoredSession,
  setStoredRole,
  setStoredUserId,
  clearAuthStorage,
} from "./storage";


/* =========================================================
   TYPES
========================================================= */

export interface Session {
  userId: string;
  username: string;

  // Backend role ID
  roleId: number | null;

  // User can have one or multiple roles
  roles: Role[];

  // Currently active role
  activeRole: Role | null;

  identifier?: string;
}


export interface SignInPayload {
  identifier?: string;
  username?: string;

  userId?: string;
  id?: string;
  user_id?: string;

  role?: Role;
  roleName?: Role;

  roleId?: number | string;
  activeRoleId?: number | string;

  roles?: Role[];
  activeRole?: Role;

  accessToken?: string;
  token?: string;

  fullName?: string;
  email?: string;
  phone?: string;

  [key: string]: any;
}


interface SessionContextType {
  session: Session | null;

  userId: string;
  username: string;
  identifier: string;

  roleId: number | null;
  activeRole: Role | null;
  roles: Role[];

  isAuthenticated: boolean;

  signIn: (payload: SignInPayload) => void;
  signOut: () => void;

  addRole: (newRole: Role, newRoleId: number) => void;
  setActiveRole: (newRole: Role, newRoleId: number) => void;
}


/* =========================================================
   CONTEXT
========================================================= */

const SessionContext =
  createContext<SessionContextType | undefined>(
    undefined
  );


/* =========================================================
   INITIAL SESSION
========================================================= */

export const initialSession = (
  identifier = "",
  userId?: string,
  role?: Role | null,
  roleId?: number | null,
  roles?: Role[]
): Session => {

  const uid =
    userId ||
    getStoredUserId() ||
    "";

  const storedRole =
    getStoredRole();

  const currentRole =
    role ??
    storedRole ??
    null;

  const currentRoleId =
    roleId ??
    null;

  const currentRoles =
    roles ??
    (currentRole ? [currentRole] : []);

  return {
    userId: uid,

    username: identifier,

    identifier,

    roleId: currentRoleId,

    roles: currentRoles,

    activeRole: currentRole,
  };
};


/* =========================================================
   PROVIDER
========================================================= */

export function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  /* -------------------------------------------------------
     Load stored session
  ------------------------------------------------------- */

  const [session, setSession] =
    useState<Session | null>(() => {

      try {

        const storedSession =
          getStoredSession();

        if (storedSession) {

          return {
            userId:
              storedSession.userId || "",

            username:
              storedSession.username || "",

            identifier:
              storedSession.username || "",

            roleId:
              typeof storedSession.roleId === "number"
                ? storedSession.roleId
                : null,

            roles:
              Array.isArray(storedSession.roles)
                ? storedSession.roles
                : [],

            activeRole:
              storedSession.activeRole || null,
          };
        }

      } catch (error) {

        console.error(
          "Failed to load stored session:",
          error
        );
      }

      return null;
    });


  /* =======================================================
     SAVE SESSION
  ======================================================= */

  useEffect(() => {

    if (!session) {
      return;
    }

    try {

      setStoredSession(session);

      if (session.userId) {

        setStoredUserId(
          session.userId
        );
      }

      /*
       * Store active role only when
       * a valid active role exists.
       */

      if (session.activeRole) {

        setStoredRole(
          session.activeRole
        );

      } else {

        setStoredRole(null);
      }

    } catch (error) {

      console.error(
        "Failed to save session:",
        error
      );
    }

  }, [session]);


  /* =======================================================
     SIGN IN
  ======================================================= */

  const signIn = (
    payload: SignInPayload
  ) => {

    console.log(
      "SessionProvider signIn payload:",
      payload
    );


    /* -----------------------------------------------------
       USER ID
    ----------------------------------------------------- */

    const userId =
      payload.userId ||
      payload.id ||
      payload.user_id ||
      "";


    /* -----------------------------------------------------
       USERNAME / IDENTIFIER
    ----------------------------------------------------- */

    const username =
      payload.username ||
      payload.identifier ||
      payload.email ||
      payload.phone ||
      "";


    /* -----------------------------------------------------
       ROLE
       
       Priority:
       1. activeRole
       2. roleName
       3. role
    ----------------------------------------------------- */

    let role: Role | null = null;

    if (
      payload.activeRole === "borrower" ||
      payload.activeRole === "lender"
    ) {

      role =
        payload.activeRole;

    } else if (
      payload.roleName === "borrower" ||
      payload.roleName === "lender"
    ) {

      role =
        payload.roleName;

    } else if (
      payload.role === "borrower" ||
      payload.role === "lender"
    ) {

      role =
        payload.role;
    }


    /* -----------------------------------------------------
       ROLE ID
       
       Prefer activeRoleId because this represents
       the currently active role.
       
       Fallback to roleId.
    ----------------------------------------------------- */

    let roleId: number | null = null;

    const rawRoleId =
      payload.activeRoleId ??
      payload.roleId;

    if (
      typeof rawRoleId === "number"
    ) {

      roleId =
        rawRoleId;

    } else if (
      typeof rawRoleId === "string" &&
      rawRoleId.trim() !== ""
    ) {

      const parsedRoleId =
        Number(rawRoleId);

      if (
        !Number.isNaN(parsedRoleId)
      ) {

        roleId =
          parsedRoleId;
      }
    }


    /* -----------------------------------------------------
       ROLES
       
       If backend sends roles, use them.
       
       Otherwise only create an array when
       an active role actually exists.
    ----------------------------------------------------- */

    let roles: Role[] = [];

    if (
      Array.isArray(payload.roles)
    ) {

      roles =
        payload.roles.filter(
          (item): item is Role =>
            item === "borrower" ||
            item === "lender"
        );

    } else if (role) {

      roles = [role];
    }


    /* -----------------------------------------------------
       ACTIVE ROLE
    ----------------------------------------------------- */

    const activeRole: Role | null =
      role || null;


    /* -----------------------------------------------------
       CREATE SESSION
    ----------------------------------------------------- */

    const next: Session = {

      userId,

      username,

      identifier: username,

      roleId,

      roles,

      activeRole,
    };


    console.log(
      "SessionProvider next session:",
      next
    );


    setSession(next);


    /* -----------------------------------------------------
       STORE USER ID
    ----------------------------------------------------- */

    if (userId) {

      setStoredUserId(
        userId
      );
    }


    /* -----------------------------------------------------
       STORE ACTIVE ROLE ONLY IF ONE EXISTS
    ----------------------------------------------------- */

    if (activeRole) {

      setStoredRole(
        activeRole
      );

    } else {

      setStoredRole(null);
    }
  };


  /* =======================================================
     SIGN OUT
  ======================================================= */

  const signOut = () => {
  console.log("SessionProvider signOut");

  // CLEAR ALL SESSION FIELDS
  setSession(null);

  // CLEAR STORED USER ID
  setStoredUserId(null);

  // CLEAR STORED ACTIVE ROLE
  setStoredRole(null);

  // CLEAR ALL PERSISTED AUTHENTICATION DATA
  clearAuthStorage();

window.location.reload();};



  /* =======================================================
     ADD ROLE
     
     Example:
       addRole("lender", 4)

     Existing:
       borrower / 3

     After:
       borrower / lender
       active role = lender
       active role ID = 4
  ======================================================= */

  const addRole = (
    newRole: Role,
    newRoleId: number
  ) => {

    setSession((prev) => {

      if (!prev) {
        return prev;
      }


      const nextRoles =
        prev.roles.includes(
          newRole
        )
          ? prev.roles
          : [
              ...prev.roles,
              newRole,
            ];


      const next: Session = {

        ...prev,

        roles:
          nextRoles,

        activeRole:
          newRole,

        roleId:
          newRoleId,
      };


      console.log(
        "SessionProvider addRole:",
        next
      );


      return next;
    });
  };


  /* =======================================================
     SET ACTIVE ROLE

     Example:
       setActiveRole("lender", 4)

     User still has:
       borrower + lender

     But current active role becomes:
       lender
  ======================================================= */

  const setActiveRole = (
    newRole: Role,
    newRoleId: number
  ) => {

    setSession((prev) => {

      if (!prev) {
        return prev;
      }


      /* -----------------------------------------------
         Make sure active role exists in roles
      ------------------------------------------------ */

      const nextRoles =
        prev.roles.includes(
          newRole
        )
          ? prev.roles
          : [
              ...prev.roles,
              newRole,
            ];


      const next: Session = {

        ...prev,

        roles:
          nextRoles,

        activeRole:
          newRole,

        roleId:
          newRoleId,
      };


      console.log(
        "SessionProvider setActiveRole:",
        next
      );


      return next;
    });
  };


  /* =======================================================
     DERIVED VALUES
  ======================================================= */

  const activeRole =
    session?.activeRole ||
    getStoredRole() ||
    null;


  const username =
    session?.username ||
    session?.identifier ||
    "";


  const identifier =
    session?.identifier ||
    session?.username ||
    "";


  const roleId =
    session?.roleId ??
    null;


  const roles =
    session?.roles ||
    (
      activeRole
        ? [activeRole]
        : []
    );


  const isAuthenticated =
    Boolean(
      session?.userId
    );


  /* =======================================================
     CONTEXT VALUE
  ======================================================= */

  const value =
    useMemo<SessionContextType>(
      () => ({

        session,

        userId:
          session?.userId || "",

        username,

        identifier,

        roleId,

        activeRole,

        roles,

        isAuthenticated,

        signIn,

        signOut,

        addRole,

        setActiveRole,

      }),

      [
        session,
        username,
        identifier,
        roleId,
        activeRole,
        roles,
        isAuthenticated,
      ]
    );


  /* =======================================================
     PROVIDER
  ======================================================= */

  return (
    <SessionContext.Provider
      value={value}
    >
      {children}
    </SessionContext.Provider>
  );
}


/* =========================================================
   HOOK
========================================================= */

export function useSession() {

  const context =
    useContext(
      SessionContext
    );

  if (!context) {

    throw new Error(
      "useSession must be used inside SessionProvider"
    );
  }

  return context;
}


export default SessionContext;