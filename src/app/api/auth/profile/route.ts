import { NextRequest, NextResponse } from "next/server";

const BASE =
  process.env.API_INTERNAL_URL ??
  process.env.BACKEND_URL ??
  process.env.NEXT_PUBLIC_API_BASE ??
  "";

function rewriteSetCookie(src: string) {
  const parts = src.split(";").map((p) => p.trim());
  const [nameValue, ...attrs] = parts;

  // Drop Domain= so cookie binds to the current host (your Next app)
  const kept = attrs.filter((a) => !/^domain=/i.test(a));
  if (!kept.some((a) => /^path=/i.test(a))) kept.push("Path=/");
  if (!kept.some((a) => /^samesite=/i.test(a))) kept.push("SameSite=Lax");
  if (process.env.NODE_ENV === "production" && !kept.some((a) => /^secure$/i.test(a))) {
    kept.push("Secure");
  }
  return [nameValue, ...kept].join("; ");
}

export async function GET(req: NextRequest) {
  // Ensure BASE is absolute and not this same Next origin (avoid recursion)
  let upstreamBase: URL;
  try {
    upstreamBase = new URL(BASE);
  } catch {
    return NextResponse.json(
      { error: "BACKEND_URL/API_INTERNAL_URL must be an absolute URL (e.g. https://api.example.com)" },
      { status: 500 }
    );
  }
  if (upstreamBase.origin === req.nextUrl.origin) {
    return NextResponse.json(
      { error: "Misconfiguration: BACKEND_URL points to this Next app, causing recursion." },
      { status: 500 }
    );
  }

  const upstreamUrl = new URL("/api/auth/profile", upstreamBase).toString();

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method: "GET",
      // We forward cookies explicitly; credentials setting is not required server-side
      headers: {
        cookie: req.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to reach auth backend", detail: String(err) },
      { status: 502 }
    );
  }

  const body = await upstream.text();
  const res = new NextResponse(body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
    },
  });

  // Forward ALL Set-Cookie headers, rewriting Domain/attributes for this host
  const setCookies =
    (upstream.headers as any).getSetCookie?.() ??
    (upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie")!] : []);
  for (const c of setCookies) {
    res.headers.append("set-cookie", rewriteSetCookie(c));
  }

  return res;
}