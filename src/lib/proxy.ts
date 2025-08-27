import { NextRequest, NextResponse } from "next/server";

export const RAW_BASE =
  process.env.API_INTERNAL_URL ??
  process.env.BACKEND_URL ??
  process.env.NEXT_PUBLIC_API_BASE ??
  "";

/** Build a full URL to your Nest API, auto-adding `/api` if missing on base */
export function buildApiUrl(path: string): string {
  if (!RAW_BASE) throw new Error("Set API_INTERNAL_URL or BACKEND_URL or NEXT_PUBLIC_API_BASE");
  const u = new URL(RAW_BASE);
  const basePath = u.pathname.replace(/\/+$/, "");
  const apiBase = /\/api$/i.test(basePath) ? basePath : `${basePath}/api`;
  u.pathname = `${apiBase}${path}`;
  return u.toString();
}

/** Forward request to upstream, attaching the JWT from cookie as Authorization header. */
export async function proxyJson(
  req: NextRequest,
  targetUrl: string,
  init?: RequestInit
): Promise<NextResponse> {
  const token = req.cookies.get("access_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const method = init?.method ?? req.method;
  let body: BodyInit | undefined;
  if (method !== "GET" && method !== "HEAD") {
    body = init?.body ?? (await req.text());
  }

  const upstream = await fetch(targetUrl, {
    method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
    body,
    cache: "no-store",
  });

  const ct = upstream.headers.get("content-type") ?? "application/json";

  if (ct.includes("application/json")) {
    const data = await upstream.json().catch(() => null);
    return NextResponse.json(data, { status: upstream.status });
  } else {
    const text = await upstream.text();
    return new NextResponse(text, { status: upstream.status, headers: { "content-type": ct } });
  }
}

/** Helper: append the same query string from the incoming request to the target URL. */
export function withSearchFrom(req: NextRequest, baseUrl: string): string {
  const u = new URL(baseUrl);
  u.search = req.nextUrl.searchParams.toString();
  return u.toString();
}