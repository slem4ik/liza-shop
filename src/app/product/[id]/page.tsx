import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { serializeWool } from "@/lib/api-utils";
import { StoreShell } from "@/components/store-shell";
import { ProductOrderForm } from "@/components/product-order-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Weight, Tag, Scissors } from "lucide-react";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

// Страница товара: фото, описание, форма заказа с выбором опций
export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } });

  if (!product) {
    notFound();
  }

  // Подгружаем справочники для формы заказа
  const [wools, knittings] = await Promise.all([
    db.woolType.findMany({ orderBy: { pricePerGram: "asc" } }),
    db.knittingStyle.findMany({ orderBy: { priceModifier: "asc" } }),
  ]);

  return (
    <StoreShell>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="mb-4 gap-1 text-muted-foreground"
        >
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Назад к витрине
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Фото */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-border/60 bg-secondary shadow-sm">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center text-muted-foreground">
                  Нет фото
                </div>
              )}
            </div>
          </div>

          {/* Инфо + форма */}
          <div className="space-y-6">
            <div>
              <Badge className="mb-2 bg-accent/15 text-accent-foreground">
                {product.category}
              </Badge>
              <h1 className="font-serif text-3xl font-bold text-foreground">
                {product.name}
              </h1>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-accent" />
                  Базовая цена:{" "}
                  <span className="font-semibold text-foreground">
                    {formatPrice(product.basePrice)}
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Weight className="h-4 w-4 text-accent" />
                  Вес:{" "}
                  <span className="font-semibold text-foreground">
                    {product.weightGrams} г
                  </span>
                </span>
              </div>
              {product.description && (
                <p className="mt-4 text-foreground/80 leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            <Card className="border-border/60 bg-secondary/40">
              <CardContent className="flex items-start gap-3 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <Scissors className="h-4 w-4" />
                </div>
                <div className="text-sm text-muted-foreground">
                  Это базовая цена готового фасона. Итоговая стоимость зависит
                  от выбранной шерсти и узора вязки — рассчитывается в форме
                  ниже по формуле{" "}
                  <span className="font-medium text-foreground">
                    база + (вес × цена шерсти) × модификатор вязки
                  </span>
                  .
                </div>
              </CardContent>
            </Card>

            <ProductOrderForm
              product={product}
              wools={wools.map(serializeWool)}
              knittings={knittings}
            />
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
