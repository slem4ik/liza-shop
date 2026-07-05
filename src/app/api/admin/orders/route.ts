import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, parseColors } from "@/lib/api-utils";
import { ORDER_STATUS_LABELS } from "@/lib/validations";

// GET /api/admin/orders — список всех заказов (новые первыми)
export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const orders = await db.order.findMany({
    where: status ? { status } : undefined,
    include: {
      product: true,
      wool: true,
      knitting: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Сериализуем (распаковываем цвета шерсти)
  const result = orders.map((o) => ({
    id: o.id,
    customerName: o.customerName,
    phone: o.phone,
    color: o.color,
    totalPrice: o.totalPrice,
    status: o.status,
    statusLabel: ORDER_STATUS_LABELS[o.status as keyof typeof ORDER_STATUS_LABELS] ?? o.status,
    notes: o.notes,
    createdAt: o.createdAt,
    product: {
      id: o.product.id,
      name: o.product.name,
      category: o.product.category,
    },
    wool: {
      id: o.wool.id,
      name: o.wool.name,
      colorsAvailable: parseColors(o.wool.colorsAvailable),
    },
    knitting: {
      id: o.knitting.id,
      name: o.knitting.name,
    },
  }));

  return NextResponse.json(result);
}
