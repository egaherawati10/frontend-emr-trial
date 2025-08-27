import { NextRequest, NextResponse } from "next/server";

// Prefer an internal, non-public base if you have one.
const RAW_BASE =
  process.env.API_INTERNAL_URL ??
  process.env.BACKEND_URL ??
  process.env.NEXT_PUBLIC_API_BASE ??
  "";

// Build /api/medical-records/:id/records safely even if RAW_BASE already has /api
function resolveUpstream(base: string, medicalRecordId: string): string {
  if (!base) return "";
  const u = new URL(base);
  const basePath = u.pathname.replace(/\/+$/, "");
  const withApi = /\/api$/i.test(basePath) ? basePath : `${basePath}/api`;
  u.pathname = `${withApi}/medical-records/${encodeURIComponent(
    medicalRecordId
  )}/records`;
  return u.toString();
}

export async function POST(req: NextRequest, ctx: { params: { medicalRecordId: string } }) {
  const target = resolveUpstream(RAW_BASE, ctx.params.medicalRecordId);
  if (!target) {
    return NextResponse.json(
      { error: "Set API_INTERNAL_URL or BACKEND_URL or NEXT_PUBLIC_API_BASE" },
      { status: 500 }
    );
  }

  // Read JWT from cookie set during login proxy
  const token = req.cookies.get("access_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Forward JSON body
  const body = await req.json();

  const upstream = await fetch(target, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const contentType = upstream.headers.get("content-type") ?? "application/json";

  if (contentType.includes("application/json")) {
    const data = await upstream.json().catch(() => null);
    return NextResponse.json(data ?? null, { status: upstream.status });
  } else {
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "content-type": contentType },
    });
  }
}