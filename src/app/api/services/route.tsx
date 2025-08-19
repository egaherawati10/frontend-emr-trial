import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const keyword = searchParams.get("q") || "";

  const layanan = await prisma.pelayanan.findMany({
    where: {
      nama: { contains: keyword, mode: "insensitive" },
    },
    take: 10,
  });

  return NextResponse.json(layanan);
}