import { NextRequest, NextResponse } from "next/server";

const BASE =
  process.env.API_INTERNAL_URL ??
  process.env.BACKEND_URL ??
  process.env.NEXT_PUBLIC_API_BASE ??
  "";

function rewriteSetCookie(src: string) {
  const parts = src.split(";").map(p => p.trim());
  const [nameValue, ...attrs] = parts;

  // Drop Domain so cookie is scoped to current host (your Next app)
  const filtered = attrs.filter(a => !/^domain=/i.test(a));

  // Ensure Path and SameSite are sane for first-party cookies
  if (!filtered.some(a => /^path=/i.test(a))) filtered.push("Path=/");
  if (!filtered.some(a => /^samesite=/i.test(a))) filtered.push("SameSite=Lax");
  // In prod over HTTPS, ensure Secure
  if (process.env.NODE_ENV === "production" && !filtered.some(a => /^secure$/i.test(a))) {
    filtered.push("Secure");
  }

  return [nameValue, ...filtered].join("; ");
}

export async function POST(req: NextRequest) {
  if (!BASE) {
    return NextResponse.json({ error: "BACKEND_URL/API_INTERNAL_URL not set" }, { status: 500 });
  }

  const body = await req.text();
  const upstream = await fetch(new URL("/api/auth/login", BASE).toString(), {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
    body,
    cache: "no-store",
  });

  const text = await upstream.text();
  const res = new NextResponse(text, {
    status: upstream.status,
    headers: { "content-type": upstream.headers.get("content-type") ?? "application/json" },
  });

  // Forward and rewrite all Set-Cookie headers
  const setCookies =
    (upstream.headers as any).getSetCookie?.() ??
    (upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie")!] : []);
  for (const c of setCookies) res.headers.append("set-cookie", rewriteSetCookie(c));

  return res;
}