import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/shop/knitting — список всех типов вязки (публичный)
export async function GET() {
  const knittings = await db.knittingStyle.findMany({
    orderBy: { priceModifier: "asc" },
  });
  return NextResponse.json(knittings);
}
