import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, parseColors } from "@/lib/api-utils";
import {
  orderStatusSchema,
  parseOrFail,
  ORDER_STATUS_LABELS,
} from "@/lib/validations";

// PUT /api/admin/orders/[id] — обновить статус заказа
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

  const parsed = parseOrFail(orderStatusSchema, body);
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

  try {
    const order = await db.order.update({
      where: { id },
      data: { status: parsed.value.status },
      include: { product: true, wool: true, knitting: true },
    });

    return NextResponse.json({
      id: order.id,
      status: order.status,
      statusLabel:
        ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS] ??
        order.status,
      totalPrice: order.totalPrice,
      customerName: order.customerName,
      phone: order.phone,
      color: order.color,
      notes: order.notes,
      createdAt: order.createdAt,
      product: { id: order.product.id, name: order.product.name, category: order.product.category },
      wool: {
        id: order.wool.id,
        name: order.wool.name,
        colorsAvailable: parseColors(order.wool.colorsAvailable),
      },
      knitting: { id: order.knitting.id, name: order.knitting.name },
    });
  } catch {
    return NextResponse.json({ error: "Заказ не найден" }, { status: 404 });
  }
}
