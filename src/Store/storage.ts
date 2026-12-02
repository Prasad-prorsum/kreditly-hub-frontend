/**
 * Storage utility for Kreditly Hub
 * Centralizes minimal localStorage access for auth tokens and session identity.
 */

import type { Role } from "@/StaticData/static-data";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
  SESSION: "kreditly.session",
  USER_ID: "kreditly.userId",
  USER_ROLE: "kreditly.userRole",
} as const;


/* =========================================================
   STORED SESSION
========================================================= */

export interface StoredSession {
  userId: string;
  username: string;

  // Backend active role ID
  roleId: number | null;

  // User can have multiple roles
  roles: Role[];

  // Currently active role
  activeRole: Role | null;
}


/* =========================================================
   ACCESS TOKEN
========================================================= */

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(
      STORAGE_KEYS.ACCESS_TOKEN
    );
  } catch {
    return null;
  }
}


export function setStoredToken(
  token: string
): void {
  try {
    if (token) {
      localStorage.setItem(
        STORAGE_KEYS.ACCESS_TOKEN,
        token
      );
    } else {
      localStorage.removeItem(
        STORAGE_KEYS.ACCESS_TOKEN
      );
    }
  } catch {
    /* ignore */
  }
}


/* =========================================================
   REFRESH TOKEN
========================================================= */

export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(
      STORAGE_KEYS.REFRESH_TOKEN
    );
  } catch {
    return null;
  }
}


export function setStoredRefreshToken(
  token: string
): void {
  try {
    if (token) {
      localStorage.setItem(
        STORAGE_KEYS.REFRESH_TOKEN,
        token
      );
    } else {
      localStorage.removeItem(
        STORAGE_KEYS.REFRESH_TOKEN
      );
    }
  } catch {
    /* ignore */
  }
}


/* =========================================================
   SESSION
========================================================= */

export function getStoredSession(): StoredSession | null {
  try {
    const raw =
      localStorage.getItem(
        STORAGE_KEYS.SESSION
      );

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);

    if (!parsed || !parsed.userId) {
      return null;
    }


    /* -----------------------------------------------------
       ROLE ID
    ----------------------------------------------------- */

    const roleId =
      typeof parsed.roleId === "number"
        ? parsed.roleId
        : null;


    /* -----------------------------------------------------
       ROLES
    ----------------------------------------------------- */

    const roles: Role[] =
      Array.isArray(parsed.roles)
        ? parsed.roles.filter(
            (role: unknown): role is Role =>
              role === "borrower" ||
              role === "lender"
          )
        : [];


    /* -----------------------------------------------------
       ACTIVE ROLE
    ----------------------------------------------------- */

    const activeRole: Role | null =
      parsed.activeRole === "borrower" ||
      parsed.activeRole === "lender"
        ? parsed.activeRole
        : null;


    return {
      userId:
        typeof parsed.userId === "string"
          ? parsed.userId
          : "",

      username:
        typeof parsed.username === "string"
          ? parsed.username
          : "",

      roleId,

      roles,

      activeRole,
    };

  } catch {
    return null;
  }
}


export function setStoredSession(
  session: StoredSession | null
): void {

  try {

    /* -----------------------------------------------------
       CLEAR SESSION
    ----------------------------------------------------- */

    if (!session) {

      localStorage.removeItem(
        STORAGE_KEYS.SESSION
      );

      localStorage.removeItem(
        STORAGE_KEYS.USER_ID
      );

      localStorage.removeItem(
        STORAGE_KEYS.USER_ROLE
      );

      return;
    }


    /* -----------------------------------------------------
       STORE COMPLETE SESSION
    ----------------------------------------------------- */

    localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify(session)
    );


    /* -----------------------------------------------------
       STORE USER ID
    ----------------------------------------------------- */

    if (session.userId) {

      localStorage.setItem(
        STORAGE_KEYS.USER_ID,
        session.userId
      );

    } else {

      localStorage.removeItem(
        STORAGE_KEYS.USER_ID
      );
    }


    /* -----------------------------------------------------
       STORE ACTIVE ROLE ONLY
       
       Do NOT automatically assign borrower.
    ----------------------------------------------------- */

    if (
      session.activeRole === "borrower" ||
      session.activeRole === "lender"
    ) {

      localStorage.setItem(
        STORAGE_KEYS.USER_ROLE,
        session.activeRole
      );

    } else {

      localStorage.removeItem(
        STORAGE_KEYS.USER_ROLE
      );
    }

  } catch {
    /* ignore */
  }
}


/* =========================================================
   USER ID
========================================================= */

export function getStoredUserId(): string {

  try {

    /* -----------------------------------------------------
       Direct USER ID
    ----------------------------------------------------- */

    const direct =
      localStorage.getItem(
        STORAGE_KEYS.USER_ID
      );

    if (direct) {
      return direct;
    }


    /* -----------------------------------------------------
       Fallback to SESSION
    ----------------------------------------------------- */

    const rawSession =
      localStorage.getItem(
        STORAGE_KEYS.SESSION
      );

    if (rawSession) {

      const parsed =
        JSON.parse(rawSession);

      if (
        parsed &&
        typeof parsed.userId === "string" &&
        parsed.userId
      ) {

        return parsed.userId;
      }
    }

  } catch {
    /* ignore */
  }

  return "";
}


export function setStoredUserId(
  userId: string
): void {

  try {

    if (userId) {

      localStorage.setItem(
        STORAGE_KEYS.USER_ID,
        userId
      );

    } else {

      localStorage.removeItem(
        STORAGE_KEYS.USER_ID
      );
    }

  } catch {
    /* ignore */
  }
}


/* =========================================================
   ROLE
========================================================= */

export function getStoredRole(): Role | null {

  try {

    /* -----------------------------------------------------
       Direct active role
    ----------------------------------------------------- */

    const direct =
      localStorage.getItem(
        STORAGE_KEYS.USER_ROLE
      );


    if (
      direct === "borrower" ||
      direct === "lender"
    ) {

      return direct;
    }


    /* -----------------------------------------------------
       Check stored session
    ----------------------------------------------------- */

    const rawSession =
      localStorage.getItem(
        STORAGE_KEYS.SESSION
      );


    if (rawSession) {

      const parsed =
        JSON.parse(rawSession);


      if (
        parsed?.activeRole === "borrower" ||
        parsed?.activeRole === "lender"
      ) {

        return parsed.activeRole;
      }
    }

  } catch {
    /* ignore */
  }


  /*
   * IMPORTANT:
   *
   * Do NOT return "borrower" here.
   *
   * A new user can legitimately have no role.
   */

  return null;
}


export function setStoredRole(
  role: Role | null
): void {

  try {

    if (
      role === "borrower" ||
      role === "lender"
    ) {

      localStorage.setItem(
        STORAGE_KEYS.USER_ROLE,
        role
      );

    } else {

      localStorage.removeItem(
        STORAGE_KEYS.USER_ROLE
      );
    }

  } catch {
    /* ignore */
  }
}


/* =========================================================
   CLEAR AUTH STORAGE
========================================================= */

export function clearAuthStorage(): void {

  try {

    /* -----------------------------------------------------
       ACCESS TOKEN
    ----------------------------------------------------- */

    localStorage.removeItem(
      STORAGE_KEYS.ACCESS_TOKEN
    );


    /* -----------------------------------------------------
       REFRESH TOKEN
    ----------------------------------------------------- */

    localStorage.removeItem(
      STORAGE_KEYS.REFRESH_TOKEN
    );


    /* -----------------------------------------------------
       USER ID
    ----------------------------------------------------- */

    localStorage.removeItem(
      STORAGE_KEYS.USER_ID
    );


    /* -----------------------------------------------------
       USER ROLE
    ----------------------------------------------------- */

    localStorage.removeItem(
      STORAGE_KEYS.USER_ROLE
    );


    /* -----------------------------------------------------
       COMPLETE SESSION
    ----------------------------------------------------- */

    localStorage.removeItem(
      STORAGE_KEYS.SESSION
    );


    /* -----------------------------------------------------
       LEGACY KEYS
    ----------------------------------------------------- */

    localStorage.removeItem(
      "kreditly.userInfo"
    );

    localStorage.removeItem(
      "kreditly.userRoles"
    );

  } catch {
    /* ignore */
  }
}