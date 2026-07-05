import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/api-utils";
import { knittingSchema, parseOrFail } from "@/lib/validations";

// PUT /api/admin/knitting/[id] — обновить тип вязки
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

  const dup = await db.knittingStyle.findFirst({
    where: { name, NOT: { id } },
  });
  if (dup) {
    return NextResponse.json(
      { error: "Другой тип вязки уже использует это название" },
      { status: 409 },
    );
  }

  try {
    const knitting = await db.knittingStyle.update({
      where: { id },
      data: { name, priceModifier, description: description ?? null },
    });
    return NextResponse.json(knitting);
  } catch {
    return NextResponse.json({ error: "Тип вязки не найден" }, { status: 404 });
  }
}

// DELETE /api/admin/knitting/[id] — удалить тип вязки
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await params;
  try {
    await db.knittingStyle.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Тип вязки не найден" }, { status: 404 });
  }
}
