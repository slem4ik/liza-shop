import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/api-utils";
import { knittingSchema, parseOrFail } from "@/lib/validations";

// GET /api/admin/knitting — список типов вязки
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const knittings = await db.knittingStyle.findMany({
    orderBy: { priceModifier: "asc" },
  });
  return NextResponse.json(knittings);
}

// POST /api/admin/knitting — создать тип вязки
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = parseOrFail(knittingSchema, body);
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

  const { name, priceModifier, description } = parsed.value;

  const existing = await db.knittingStyle.findUnique({ where: { name } });
  if (existing) {
    return NextResponse.json(
      { error: "Тип вязки с таким названием уже существует" },
      { status: 409 },
    );
  }

  const knitting = await db.knittingStyle.create({
    data: { name, priceModifier, description: description ?? null },
  });
  return NextResponse.json(knitting, { status: 201 });
}
