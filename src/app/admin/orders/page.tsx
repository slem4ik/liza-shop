"use client";

import { useEffect, useState, Fragment } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { formatPrice } from "@/lib/pricing";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_BADGE,
  type OrderStatus,
} from "@/lib/validations";
import type { OrderListItem } from "@/lib/types";
import {
  Loader2,
  ShoppingBag,
  Phone,
  ChevronDown,
  ChevronUp,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const url =
      filter === "ALL"
        ? "/api/admin/orders"
        : `/api/admin/orders?status=${filter}`;
    const data = await fetch(url).then((r) => r.json());
    if (Array.isArray(data)) setOrders(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function changeStatus(id: string, status: OrderStatus) {
    // Оптимистичное обновление
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status, statusLabel: ORDER_STATUS_LABELS[status] }
          : o,
      ),
    );
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast.error("Не удалось обновить статус");
        load();
        return;
      }
      toast.success(`Статус: ${ORDER_STATUS_LABELS[status]}`);
    } catch {
      toast.error("Ошибка сети");
      load();
    }
  }

  const filterTabs: { value: OrderStatus | "ALL"; label: string }[] = [
    { value: "ALL", label: "Все" },
    ...ORDER_STATUSES.map((s) => ({ value: s, label: ORDER_STATUS_LABELS[s] })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground">Заказы</h1>
        <p className="text-sm text-muted-foreground">
          {orders.length} заказов · меняйте статус по мере выполнения
        </p>
      </div>

      {/* Фильтр по статусам */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Filter className="h-4 w-4" />
          Статус:
        </span>
        {filterTabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setFilter(t.value)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              filter === t.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-accent/50",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="border-border/60">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted-foreground">
              <ShoppingBag className="h-8 w-8 opacity-40" />
              Заказов нет
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-warm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8" />
                    <TableHead>Клиент</TableHead>
                    <TableHead>Изделие</TableHead>
                    <TableHead>Состав</TableHead>
                    <TableHead className="text-right">Сумма</TableHead>
                    <TableHead>Статус</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => {
                    const isOpen = expanded === o.id;
                    return (
                      <Fragment key={o.id}>
                        <TableRow
                          className="cursor-pointer hover:bg-secondary/40"
                          onClick={() =>
                            setExpanded(isOpen ? null : o.id)
                          }
                        >
                          <TableCell className="text-muted-foreground">
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-foreground">
                              {o.customerName}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="h-3 w-3" />
                              {o.phone}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-foreground">
                              {o.product.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {o.product.category}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            <div>{o.wool.name}</div>
                            <div>{o.knitting.name}</div>
                          </TableCell>
                          <TableCell className="text-right font-serif font-semibold text-foreground">
                            {formatPrice(o.totalPrice)}
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Select
                              value={o.status}
                              onValueChange={(v) =>
                                changeStatus(o.id, v as OrderStatus)
                              }
                            >
                              <SelectTrigger className="h-8 w-36">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ORDER_STATUSES.map((s) => (
                                  <SelectItem key={s} value={s}>
                                    {ORDER_STATUS_LABELS[s]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                        {isOpen && (
                          <TableRow key={o.id + "-detail"} className="bg-secondary/30">
                            <TableCell colSpan={6} className="p-4">
                              <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                                <DetailItem
                                  label="Дата заказа"
                                  value={new Date(o.createdAt).toLocaleString(
                                    "ru-RU",
                                  )}
                                />
                                <DetailItem
                                  label="Шерсть"
                                  value={o.wool.name}
                                />
                                <DetailItem
                                  label="Вязка"
                                  value={o.knitting.name}
                                />
                                <DetailItem
                                  label="Цвет"
                                  value={o.color || "не выбран"}
                                />
                                <DetailItem
                                  label="Телефон"
                                  value={o.phone}
                                />
                                <DetailItem
                                  label="Сумма"
                                  value={formatPrice(o.totalPrice)}
                                />
                                <DetailItem
                                  label="Статус"
                                  value={
                                    <Badge
                                      variant="outline"
                                      className={ORDER_STATUS_BADGE[o.status]}
                                    >
                                      {o.statusLabel}
                                    </Badge>
                                  }
                                />
                              </div>
                              {o.notes && (
                                <div className="mt-3 rounded-lg border border-border/60 bg-card p-3">
                                  <div className="mb-1 text-xs font-medium text-muted-foreground">
                                    Комментарий клиента
                                  </div>
                                  <div className="text-foreground">
                                    {o.notes}
                                  </div>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        )}
                      </Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium text-foreground">{value}</div>
    </div>
  );
}
