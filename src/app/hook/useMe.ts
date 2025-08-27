"use client";

import useSWR from "swr";
import { signOut } from "next-auth/react"; // for clearing NextAuth session after logout
import type { MedicalRecord } from "@/types/medicalRecord";
import type { ServiceItem } from "@/types/serviceItem";
import type { Role } from "@/lib/capabilities";

// ---------- Generic JSON fetcher with good errors ----------
async function get<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new Error((await res.text()) || res.statusText);
  return res.json();
}

// ---------- Service Items ----------
export function useServiceItems() {
  const { data, error, isLoading, mutate } = useSWR<ServiceItem[]>(
    "/api/service-items",
    get,
    { revalidateOnFocus: false, keepPreviousData: true, shouldRetryOnError: false }
  );
  return {
    serviceItems: data ?? [],
    isLoading,
    error,
    refresh: mutate,
  };
}

// ---------- Latest Medical Record for a patient ----------
// Backend should support: ?patientId=..&take=1&sort=visitDate:desc
export function useLatestMedicalRecord(patientId?: number) {
  const key = patientId
    ? `/api/medical-records?patientId=${patientId}&take=1&sort=visitDate:desc`
    : null; // SWR won't fetch when key is null

  const { data, error, isLoading, mutate } = useSWR<MedicalRecord[]>(
    key,
    get,
    { revalidateOnFocus: false, keepPreviousData: true, shouldRetryOnError: false }
  );

  return {
    record: data?.[0] ?? null,
    isLoading,
    error,
    refresh: mutate,
  };
}

// ---------- Current user profile (revised) ----------
export type Me = {
  id: number;
  name: string;
  email?: string;
  username?: string;
  role: Role;
  status: "active" | "suspended";
};

// Treat 401 as "not authenticated" instead of an error
async function fetchMe(): Promise<Me | null> {
  const res = await fetch("/api/auth/profile", {
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error((await res.text()) || res.statusText);
  return res.json();
}

export function useMe() {
  const { data, error, isLoading, mutate } = useSWR<Me | null>(
    "/api/auth/profile",
    fetchMe,
    { revalidateOnFocus: false, keepPreviousData: true, shouldRetryOnError: false }
  );

  const logout = async () => {
    // Hit your Next API proxy -> Nest /auth/logout (clears refresh cookie on backend)
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    });

    // Clear NextAuth session so server proxies stop attaching Authorization
    await signOut({ redirect: false }).catch(() => { /* ignore */ });

    // Update local state to logged-out
    await mutate(null, { revalidate: false });

    if (!res.ok) {
      const msg = await res.text().catch(() => "");
      throw new Error(msg || `Logout failed (${res.status})`);
    }
  };

  // Convenience fields
  const me = data ?? null;
  const role = (me?.role ?? "guest") as Role;
  const displayName = me?.name ?? null;

  return {
    me,                         // Me | null
    role,                       // Role (guest when unauthenticated)
    displayName,                // string | null
    isAuthenticated: !!me,
    isLoading,
    error,
    refresh: mutate,
    logout,
  };
}