"use client";

import { useEffect, useMemo, useState } from "react";
import { StoreShell } from "@/components/store-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { calculatePrice, formatPrice } from "@/lib/pricing";
import type { Product, WoolType, KnittingStyle } from "@/lib/types";
import {
  Scissors,
  Check,
  Loader2,
  ShoppingBag,
  Palette,
  Phone,
  User,
  Weight,
  Info,
} from "lucide-react";

// Маршрут /builder (имя "constructor" коллидирует с Object.prototype.constructor
// в Next.js 16 devtools, поэтому используем "builder"). UI-лейбл — «Конструктор».
export default function BuilderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [wools, setWools] = useState<WoolType[]>([]);
  const [knittings, setKnittings] = useState<KnittingStyle[]>([]);
  const [loading, setLoading] = useState(true);

  // Выбранные опции
  const [productId, setProductId] = useState("");
  const [woolId, setWoolId] = useState("");
  const [knittingId, setKnittingId] = useState("");
  const [color, setColor] = useState("");

  // Контактные данные
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Загрузка справочников
  useEffect(() => {
    Promise.all([
      fetch("/api/shop/products").then((r) => r.json()),
      fetch("/api/shop/wool").then((r) => r.json()),
      fetch("/api/shop/knitting").then((r) => r.json()),
    ])
      .then(([p, w, k]) => {
        setProducts(Array.isArray(p) ? p : []);
        setWools(Array.isArray(w) ? w : []);
        setKnittings(Array.isArray(k) ? k : []);
        if (Array.isArray(p) && p.length) setProductId(p[0].id);
        if (Array.isArray(w) && w.length) setWoolId(w[0].id);
        if (Array.isArray(k) && k.length) setKnittingId(k[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedProduct = products.find((p) => p.id === productId);
  const selectedWool = wools.find((w) => w.id === woolId);
  const selectedKnitting = knittings.find((k) => k.id === knittingId);

  // Динамический расчёт цены на фронте (дублирует серверную логику)
  const totalPrice = useMemo(() => {
    if (!selectedProduct || !selectedWool || !selectedKnitting) return null;
    return calculatePrice({
      basePrice: selectedProduct.basePrice,
      weightGrams: selectedProduct.weightGrams,
      woolPricePerGram: selectedWool.pricePerGram,
      knittingModifier: selectedKnitting.priceModifier,
    });
  }, [selectedProduct, selectedWool, selectedKnitting]);

  // При смене шерсти сбрасываем выбранный цвет
  function selectWool(id: string) {
    setWoolId(id);
    setColor("");
  }

  // Валидация перед отправкой
  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!productId) e.productId = "Выберите фасон изделия";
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
          productId,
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

  if (loading) {
    return (
      <StoreShell>
        <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-32">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      </StoreShell>
    );
  }

  return (
    <StoreShell>
      {/* Заголовок */}
      <section className="border-b border-border/60 bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Badge className="mb-2 gap-1.5 bg-accent/15 text-accent-foreground">
            <Scissors className="h-3.5 w-3.5" />
            Конструктор изделия
          </Badge>
          <h1 className="font-serif text-3xl font-bold text-foreground md:text-4xl">
            Соберите своё изделие
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Три простых шага: выберите фасон, шерсть и узор вязки. Цена
            пересчитывается мгновенно по формуле{" "}
            <span className="font-medium text-foreground">
              база + (вес × цена шерсти) × модификатор вязки
            </span>
            .
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
        {/* === Левая колонка: выбор опций === */}
        <div className="space-y-6">
          {/* Шаг 1 — Фасон */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  1
                </span>
                <ShoppingBag className="h-5 w-5 text-accent" />
                Фасон изделия
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProductId(p.id)}
                    className={cn(
                      "group relative overflow-hidden rounded-xl border-2 bg-card text-left transition-all",
                      productId === p.id
                        ? "border-accent ring-2 ring-accent/30"
                        : "border-border hover:border-accent/50",
                    )}
                  >
                    <div className="relative aspect-square bg-secondary">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          Нет фото
                        </div>
                      )}
                      {productId === p.id && (
                        <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white shadow">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="p-2">
                      <div className="line-clamp-1 text-xs font-medium text-foreground">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {p.category} · {p.weightGrams}г
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {errors.productId && (
                <p className="mt-2 text-sm text-destructive">
                  {errors.productId}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Шаг 2 — Шерсть */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  2
                </span>
                <Palette className="h-5 w-5 text-accent" />
                Тип шерсти
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {wools.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => selectWool(w.id)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-left transition-all",
                      woolId === w.id
                        ? "border-accent bg-accent/5 ring-2 ring-accent/30"
                        : "border-border bg-card hover:border-accent/50",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">
                        {w.name}
                      </span>
                      {woolId === w.id && (
                        <Check className="h-4 w-4 text-accent" />
                      )}
                    </div>
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {formatPrice(w.pricePerGram)} / г
                    </div>
                    {w.description && (
                      <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {w.description}
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {w.colorsAvailable.slice(0, 6).map((c) => (
                        <span
                          key={c}
                          className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
              {errors.woolId && (
                <p className="mt-2 text-sm text-destructive">{errors.woolId}</p>
              )}
            </CardContent>
          </Card>

          {/* Шаг 3 — Вязка */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  3
                </span>
                <Scissors className="h-5 w-5 text-accent" />
                Узор вязки
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {knittings.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setKnittingId(k.id)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-left transition-all",
                      knittingId === k.id
                        ? "border-accent bg-accent/5 ring-2 ring-accent/30"
                        : "border-border bg-card hover:border-accent/50",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">
                        {k.name}
                      </span>
                      {knittingId === k.id && (
                        <Check className="h-4 w-4 text-accent" />
                      )}
                    </div>
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      Модификатор цены: ×{k.priceModifier}
                    </div>
                    {k.description && (
                      <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {k.description}
                      </div>
                    )}
                  </button>
                ))}
              </div>
              {errors.knittingId && (
                <p className="mt-2 text-sm text-destructive">
                  {errors.knittingId}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Шаг 4 — Цвет */}
          {selectedWool && selectedWool.colorsAvailable.length > 0 && (
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-serif">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    4
                  </span>
                  <Palette className="h-5 w-5 text-accent" />
                  Цвет шерсти
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {selectedWool.colorsAvailable.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={cn(
                        "rounded-full border-2 px-3 py-1.5 text-sm transition-all",
                        color === c
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-card hover:border-accent/50",
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5" />
                  Можно не выбирать — обсудим цвет при подтверждении заказа.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Шаг 5 — Контакты */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  5
                </span>
                <User className="h-5 w-5 text-accent" />
                Контактные данные
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">
                  Имя <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Как к вам обращаться"
                  className={errors.customerName ? "border-destructive" : ""}
                />
                {errors.customerName && (
                  <p className="text-sm text-destructive">
                    {errors.customerName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">
                  Телефон <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="phone"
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
                <Label htmlFor="notes">Комментарий к заказу</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Пожелания по размеру, упаковке и т.д."
                  rows={3}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  {notes.length}/500
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* === Правая колонка: итоговая цена (sticky) === */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="border-border/60 shadow-lg">
            <CardHeader>
              <CardTitle className="font-serif">Ваш заказ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <Row label="Фасон" value={selectedProduct?.name} />
                <Row label="Категория" value={selectedProduct?.category} />
                <Row
                  label="Вес изделия"
                  value={
                    selectedProduct
                      ? `${selectedProduct.weightGrams} г`
                      : undefined
                  }
                  icon={<Weight className="h-3.5 w-3.5" />}
                />
                <Separator className="my-2" />
                <Row label="Шерсть" value={selectedWool?.name} />
                <Row
                  label="Цена шерсти"
                  value={
                    selectedWool
                      ? `${formatPrice(selectedWool.pricePerGram)} / г`
                      : undefined
                  }
                />
                {color && <Row label="Цвет" value={color} />}
                <Separator className="my-2" />
                <Row label="Вязка" value={selectedKnitting?.name} />
                <Row
                  label="Модификатор"
                  value={
                    selectedKnitting
                      ? `×${selectedKnitting.priceModifier}`
                      : undefined
                  }
                />
              </div>

              <Separator />

              {selectedProduct && selectedWool && selectedKnitting && (
                <div className="space-y-1.5 rounded-lg bg-secondary/60 p-3 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Базовая цена</span>
                    <span>{formatPrice(selectedProduct.basePrice)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>
                      Шерсть ({selectedProduct.weightGrams}г ×{" "}
                      {selectedWool.pricePerGram} ₽/г)
                    </span>
                    <span>
                      {formatPrice(
                        selectedProduct.weightGrams * selectedWool.pricePerGram,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>× модификатор вязки</span>
                    <span>×{selectedKnitting.priceModifier}</span>
                  </div>
                </div>
              )}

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
                Нажимая «Заказать», вы оставляете заявку. Мастер свяжется с
                вами для подтверждения деталей и оплаты.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </StoreShell>
  );
}

function Row({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | null;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-1 text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className="text-right font-medium text-foreground">
        {value || "—"}
      </span>
    </div>
  );
}
