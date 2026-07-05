import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, serializeWool } from "@/lib/api-utils";
import { woolSchema, parseOrFail } from "@/lib/validations";

// PUT /api/admin/wool/[id] — обновить тип шерсти
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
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

  // Проверяем уникальность названия (исключая текущую запись)
  const dup = await db.woolType.findFirst({
    where: { name, NOT: { id } },
  });
  if (dup) {
    return NextResponse.json(
      { error: "Другой тип шерсти уже использует это название" },
      { status: 409 },
    );
  }

  try {
    const wool = await db.woolType.update({
      where: { id },
      data: {
        name,
        pricePerGram,
        colorsAvailable: JSON.stringify(colorsAvailable),
        description: description ?? null,
      },
    });
    return NextResponse.json(serializeWool(wool));
  } catch {
    return NextResponse.json({ error: "Тип шерсти не найден" }, { status: 404 });
  }
}

// DELETE /api/admin/wool/[id] — удалить тип шерсти
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  try {
    await db.woolType.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Тип шерсти не найден" }, { status: 404 });
  }
}
