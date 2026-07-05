import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/api-utils";
import { productSchema, parseOrFail } from "@/lib/validations";

// GET /api/admin/products — список всех товаров (для админки)
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const products = await db.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(products);
}

// POST /api/admin/products — создать товар
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = parseOrFail(productSchema, body);
  if (!parsed.ok) {
    return NextResponse.json(
      {
        error: "Ошибка валидации",
        details: parsed.errors.map((e) => ({
          path: e.path.join("."),
          message: e.message,
        })),
      },
      { status: 400 },
    );
  }

  const product = await db.product.create({ data: parsed.value });
  return NextResponse.json(product, { status: 201 });
}
