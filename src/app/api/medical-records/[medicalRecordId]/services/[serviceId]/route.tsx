import { NextRequest } from "next/server";
import { buildApiUrl, proxyJson, withSearchFrom } from "@/lib/proxy";

type Params = { params: { medicalRecordId: string; serviceId: string } };

function itemUrl(medicalRecordId: string, serviceId: string) {
  return buildApiUrl(
    `/medical-records/${encodeURIComponent(medicalRecordId)}/services/${encodeURIComponent(
      serviceId
    )}`
  );
}

export async function GET(req: NextRequest, { params }: Params) {
  const url = itemUrl(params.medicalRecordId, params.serviceId);
  return proxyJson(req, withSearchFrom(req, url), { method: "GET" });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const url = itemUrl(params.medicalRecordId, params.serviceId);
  return proxyJson(req, url, { method: "PATCH" });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const url = itemUrl(params.medicalRecordId, params.serviceId);
  return proxyJson(req, url, { method: "DELETE" });
}