import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serializeWool } from "@/lib/api-utils";

// GET /api/shop/wool — список всех типов шерсти (публичный)
export async function GET() {
  const wools = await db.woolType.findMany({ orderBy: { pricePerGram: "asc" } });
  return NextResponse.json(wools.map(serializeWool));
}
