"use client";

import { signOut } from "next-auth/react";
import { UnauthorizedError } from "@/lib/authFetch";

/**
 * Checks if an error is a 401 UnauthorizedError and signs the user out,
 * redirecting them to /login. Returns true if it was a 401, false otherwise.
 */
export function handleUnauthorized(err) {
  if (err instanceof UnauthorizedError || err?.status === 401) {
    signOut({ callbackUrl: "/login" });
    return true;
  }
  return false;
}
