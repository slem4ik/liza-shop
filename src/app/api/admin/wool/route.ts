import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, serializeWool } from "@/lib/api-utils";
import { woolSchema, parseOrFail } from "@/lib/validations";

// GET /api/admin/wool — список типов шерсти
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const wools = await db.woolType.findMany({ orderBy: { pricePerGram: "asc" } });
  return NextResponse.json(wools.map(serializeWool));
}

// POST /api/admin/wool — создать тип шерсти
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = parseOrFail(woolSchema, body);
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

  const { name, pricePerGram, colorsAvailable, description } = parsed.value;

  // Проверяем уникальность названия
  const existing = await db.woolType.findUnique({ where: { name } });
  if (existing) {
    return NextResponse.json(
      { error: "Тип шерсти с таким названием уже существует" },
      { status: 409 },
    );
  }

  const wool = await db.woolType.create({
    data: {
      name,
      pricePerGram,
      colorsAvailable: JSON.stringify(colorsAvailable),
      description: description ?? null,
    },
  });
  return NextResponse.json(serializeWool(wool), { status: 201 });
}
