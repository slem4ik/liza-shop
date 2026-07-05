"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/pricing";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_BADGE,
  type OrderStatus,
} from "@/lib/validations";
import type { AdminStats, OrderListItem } from "@/lib/types";
import {
  ShoppingBag,
  Package,
  Wallet,
  Clock,
  ArrowRight,
  Loader2,
  TrendingUp,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recent, setRecent] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/orders").then((r) => r.json()),
    ])
      .then(([s, o]) => {
        setStats(s);
        setRecent(Array.isArray(o) ? o.slice(0, 5) : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  const cards = [
    {
      label: "Всего заказов",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "text-accent",
    },
    {
      label: "Товаров в каталоге",
      value: stats.totalProducts,
      icon: Package,
      color: "text-primary",
    },
    {
      label: "Сумма заказов",
      value: formatPrice(stats.totalRevenue),
      icon: Wallet,
      color: "text-emerald-600",
    },
    {
      label: "Новых заказов",
      value: stats.byStatus.NEW,
      icon: Clock,
      color: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">
          Дашборд
        </h1>
        <p className="text-sm text-muted-foreground">
          Сводка по магазину и последние заказы
        </p>
      </div>

      {/* Карточки статистики */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="border-border/60">
              <CardContent className="flex items-center gap-3 p-5">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-secondary ${c.color}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">
                    {c.value}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {c.label}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Статусы заказов */}
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif">
            <TrendingUp className="h-5 w-5 text-accent" />
            Заказы по статусам
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
              <div
                key={st}
                className="rounded-xl border border-border/60 bg-secondary/40 p-4 text-center"
              >
                <div className="text-2xl font-bold text-foreground">
                  {stats.byStatus[st] ?? 0}
                </div>
                <Badge
                  variant="outline"
                  className={`mt-1 ${ORDER_STATUS_BADGE[st]}`}
                >
                  {ORDER_STATUS_LABELS[st]}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Последние заказы */}
      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-serif">Последние заказы</CardTitle>
          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href="/admin/orders">
              Все заказы
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Заказов пока нет
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-card p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {o.customerName} · {o.product.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {o.phone} ·{" "}
                      {new Date(o.createdAt).toLocaleString("ru-RU", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-serif font-semibold text-foreground">
                      {formatPrice(o.totalPrice)}
                    </span>
                    <Badge
                      variant="outline"
                      className={ORDER_STATUS_BADGE[o.status]}
                    >
                      {o.statusLabel}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
