import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculatePrice } from "@/lib/pricing";
import { orderSchema, parseOrFail } from "@/lib/validations";

// POST /api/shop/orders — оформить заказ (публичный)
// Цена рассчитывается на сервере по формуле, чтобы избежать накруток на фронте
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = parseOrFail(orderSchema, body);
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

  const { customerName, phone, productId, woolId, knittingId, color, notes } =
    parsed.value;

  // Проверяем существование связанных сущностей
  const [product, wool, knitting] = await Promise.all([
    db.product.findUnique({ where: { id: productId } }),
    db.woolType.findUnique({ where: { id: woolId } }),
    db.knittingStyle.findUnique({ where: { id: knittingId } }),
  ]);

  if (!product) {
    return NextResponse.json({ error: "Изделие не найдено" }, { status: 404 });
  }
  if (!wool) {
    return NextResponse.json({ error: "Тип шерсти не найден" }, { status: 404 });
  }
  if (!knitting) {
    return NextResponse.json({ error: "Тип вязки не найден" }, { status: 404 });
  }

  // Серверный расчёт итоговой цены
  const totalPrice = calculatePrice({
    basePrice: product.basePrice,
    weightGrams: product.weightGrams,
    woolPricePerGram: wool.pricePerGram,
    knittingModifier: knitting.priceModifier,
  });

  const order = await db.order.create({
    data: {
      customerName,
      phone,
      productId,
      woolId,
      knittingId,
      color: color ?? null,
      totalPrice,
      notes: notes ?? null,
      status: "NEW",
    },
    include: {
      product: true,
      wool: true,
      knitting: true,
    },
  });

  return NextResponse.json(order, { status: 201 });
}
