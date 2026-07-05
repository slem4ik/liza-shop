import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/api-utils";

// GET /api/admin/stats — статистика для дашборда
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const [totalOrders, newOrders, inProgress, ready, shipped, totalProducts, totalRevenue] =
    await Promise.all([
      db.order.count(),
      db.order.count({ where: { status: "NEW" } }),
      db.order.count({ where: { status: "IN_PROGRESS" } }),
      db.order.count({ where: { status: "READY" } }),
      db.order.count({ where: { status: "SHIPPED" } }),
      db.product.count(),
      db.order.aggregate({ _sum: { totalPrice: true } }),
    ]);

  return NextResponse.json({
    totalOrders,
    byStatus: {
      NEW: newOrders,
      IN_PROGRESS: inProgress,
      READY: ready,
      SHIPPED: shipped,
    },
    totalProducts,
    totalRevenue: totalRevenue._sum.totalPrice ?? 0,
  });
}
