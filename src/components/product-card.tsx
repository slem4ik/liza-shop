"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { ArrowRight, Weight } from "lucide-react";

// Карточка товара для витрины
export function ProductCard({ product }: { product: Product }) {
  return (
    <Card className="group overflow-hidden border-border/60 bg-card transition-all hover:shadow-lg hover:-translate-y-1 duration-300">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-secondary">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              Нет фото
            </div>
          )}
          <Badge className="absolute left-3 top-3 bg-card/90 text-foreground shadow-sm backdrop-blur">
            {product.category}
          </Badge>
        </div>
      </Link>
      <CardContent className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-serif text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
          {product.description}
        </p>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Weight className="h-3.5 w-3.5" />
          Вес: {product.weightGrams} г
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between p-4 pt-0">
        <div>
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
            от
          </div>
          <div className="font-serif text-lg font-bold text-primary">
            {formatPrice(product.basePrice)}
          </div>
        </div>
        <Button asChild size="sm" className="gap-1">
          <Link href={`/product/${product.id}`}>
            Выбрать
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
