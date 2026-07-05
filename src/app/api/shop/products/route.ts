import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/shop/products — список всех товаров (публичный)
// Опциональный параметр ?category= фильтрует по категории
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const products = await db.product.findMany({
    where: category ? { category } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}
