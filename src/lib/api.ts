export const API_BASE = process.env.NEXT_PUBLIC_API_BASE!;

type FetchOptions = RequestInit & { json?: any };

export async function apiFetch<T = any>(path: string, opts: FetchOptions = {}) {
  const { json, headers, ...rest } = opts;
  const res = await fetch(`${API_BASE}${path}`, {
    method: json ? "POST" : (opts.method ?? "GET"),
    headers: {
      ...(json ? { "Content-Type": "application/json" } : {}),
      ...(headers || {}),
    },
    body: json ? JSON.stringify(json) : opts.body,
    credentials: "include", // send/receive cookies
    ...rest,
  });

  // Try parse JSON safely
  const text = await res.text();
  const data = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;

  if (!res.ok) {
    const msg = (data && (data.message || data.error)) || `HTTP ${res.status}`;
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  return data as T;
}

// lib/api.ts
// import { cookies } from "next/headers";

// export class ApiError extends Error {
//   status: number;
//   details?: unknown;
//   constructor(message: string, status: number, details?: unknown) {
//     super(message);
//     this.status = status;
//     this.details = details;
//   }
// }

// export const API_BASE =
//   process.env.NEXT_PUBLIC_API_BASE ??
//   "https://final-project-be-egaherawati10-production.up.railway.app";

// type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// export async function apiFetch<T>(
//   path: string,
//   init?: RequestInit & { method?: Method; json?: unknown }
// ): Promise<T> {
//   const token = (await cookies()).get("access_token")?.value; // store your JWT here after login
//   const { json, ...rest } = init ?? {};
//   const res = await fetch(`${API_BASE}${path}`, {
//     ...rest,
//     method: rest.method ?? (json ? "POST" : "GET"),
//     headers: {
//       "Content-Type": "application/json",
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       ...(rest.headers || {}),
//     },
//     body: json !== undefined ? JSON.stringify(json) : rest.body,
//     cache: rest.method && rest.method !== "GET" ? "no-store" : "force-cache",
//   });

//   if (!res.ok) {
//     let details: unknown;
//     try { details = await res.json(); } catch {}
//     throw new ApiError(`API ${res.status} ${res.statusText}: ${path}`, res.status, details);
//   }
//   if (res.status === 204) return undefined as T;
//   return res.json() as Promise<T>;
// }