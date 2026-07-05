import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/shop/products/[id] — карточка одного товара (публичный)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } });

  if (!product) {
    return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
  }

  return NextResponse.json(product);
}
