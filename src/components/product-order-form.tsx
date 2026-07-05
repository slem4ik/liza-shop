"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { calculatePrice, formatPrice } from "@/lib/pricing";
import type { Product, WoolType, KnittingStyle } from "@/lib/types";
import {
  Check,
  Loader2,
  ShoppingBag,
  Phone,
  User,
  Weight,
  Info,
  Palette,
  Scissors,
} from "lucide-react";

// Форма заказа на странице товара — фасон предзаполнен, выбираем шерсть и вязку
export function ProductOrderForm({
  product,
  wools,
  knittings,
}: {
  product: Product;
  wools: WoolType[];
  knittings: KnittingStyle[];
}) {
  const [woolId, setWoolId] = useState(wools[0]?.id ?? "");
  const [knittingId, setKnittingId] = useState(knittings[0]?.id ?? "");
  const [color, setColor] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedWool = wools.find((w) => w.id === woolId);
  const selectedKnitting = knittings.find((k) => k.id === knittingId);

  const totalPrice = useMemo(() => {
    if (!selectedWool || !selectedKnitting) return null;
    return calculatePrice({
      basePrice: product.basePrice,
      weightGrams: product.weightGrams,
      woolPricePerGram: selectedWool.pricePerGram,
      knittingModifier: selectedKnitting.priceModifier,
    });
  }, [product, selectedWool, selectedKnitting]);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!woolId) e.woolId = "Выберите тип шерсти";
    if (!knittingId) e.knittingId = "Выберите тип вязки";
    if (customerName.trim().length < 2)
      e.customerName = "Имя минимум 2 символа";
    if (phone.trim().length < 6) e.phone = "Введите корректный телефон";
    else if (!/^[0-9+\-()\s]+$/.test(phone.trim()))
      e.phone = "Телефон: только цифры и +()-";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) {
      toast.error("Проверьте поля формы");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/shop/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          productId: product.id,
          woolId,
          knittingId,
          color: color || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || "Не удалось оформить заказ");
        setSubmitting(false);
        return;
      }
      toast.success("Заказ оформлен! Мы свяжемся с вами для подтверждения.");
      setCustomerName("");
      setPhone("");
      setNotes("");
      setErrors({});
    } catch {
      toast.error("Ошибка сети, попробуйте ещё раз");
      setSubmitting(false);
    }
  }

  return (
    <Card className="border-border/60 shadow-lg">
      <CardHeader>
        <CardTitle className="font-serif">Заказать изделие</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Шерсть */}
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Palette className="h-4 w-4 text-accent" />
            Тип шерсти
          </Label>
          <div className="grid gap-2">
            {wools.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  setWoolId(w.id);
                  setColor("");
                }}
                className={cn(
                  "rounded-lg border-2 p-2.5 text-left transition-all",
                  woolId === w.id
                    ? "border-accent bg-accent/5"
                    : "border-border bg-card hover:border-accent/50",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {w.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatPrice(w.pricePerGram)} / г
                  </span>
                </div>
              </button>
            ))}
          </div>
          {errors.woolId && (
            <p className="text-sm text-destructive">{errors.woolId}</p>
          )}
        </div>

        {/* Цвет (зависит от шерсти) */}
        {selectedWool && selectedWool.colorsAvailable.length > 0 && (
          <div className="space-y-2">
            <Label>Цвет шерсти</Label>
            <div className="flex flex-wrap gap-2">
              {selectedWool.colorsAvailable.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "rounded-full border-2 px-3 py-1 text-xs transition-all",
                    color === c
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-card hover:border-accent/50",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Вязка */}
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Scissors className="h-4 w-4 text-accent" />
            Узор вязки
          </Label>
          <div className="grid gap-2">
            {knittings.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setKnittingId(k.id)}
                className={cn(
                  "rounded-lg border-2 p-2.5 text-left transition-all",
                  knittingId === k.id
                    ? "border-accent bg-accent/5"
                    : "border-border bg-card hover:border-accent/50",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {k.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ×{k.priceModifier}
                  </span>
                </div>
              </button>
            ))}
          </div>
          {errors.knittingId && (
            <p className="text-sm text-destructive">{errors.knittingId}</p>
          )}
        </div>

        <Separator />

        {/* Контакты */}
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="p-customerName">
              Имя <span className="text-destructive">*</span>
            </Label>
            <Input
              id="p-customerName"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Как к вам обращаться"
              className={errors.customerName ? "border-destructive" : ""}
            />
            {errors.customerName && (
              <p className="text-sm text-destructive">{errors.customerName}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-phone">
              Телефон <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="p-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (900) 000-00-00"
                className={`pl-9 ${errors.phone ? "border-destructive" : ""}`}
              />
            </div>
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-notes">Комментарий</Label>
            <Textarea
              id="p-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Пожелания по размеру, упаковке..."
              rows={2}
              maxLength={500}
            />
          </div>
        </div>

        {/* Расчёт цены */}
        {selectedWool && selectedKnitting && (
          <div className="space-y-1.5 rounded-lg bg-secondary/60 p-3 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Базовая цена</span>
              <span>{formatPrice(product.basePrice)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>
                Шерсть ({product.weightGrams}г ×{" "}
                {selectedWool.pricePerGram} ₽/г)
              </span>
              <span>
                {formatPrice(
                  product.weightGrams * selectedWool.pricePerGram,
                )}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>× модификатор вязки</span>
              <span>×{selectedKnitting.priceModifier}</span>
            </div>
          </div>
        )}

        {/* Итог */}
        <div className="flex items-end justify-between rounded-xl bg-primary p-4 text-primary-foreground">
          <span className="text-sm font-medium">Итого</span>
          <span className="font-serif text-2xl font-bold">
            {totalPrice !== null ? formatPrice(totalPrice) : "—"}
          </span>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full gap-2"
          size="lg"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Оформляем...
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Заказать
            </>
          )}
        </Button>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Заявка не является оплатой. Мастер свяжется для подтверждения.
        </p>
      </CardContent>
    </Card>
  );
}
