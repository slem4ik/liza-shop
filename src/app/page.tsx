import { db } from "@/lib/db";
import { StoreShell } from "@/components/store-shell";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowRight, Scissors, Sparkles, Heart, Leaf } from "lucide-react";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

// Главная страница — витрина магазина
export default async function HomePage() {
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Минимальная цена для hero-блока
  const minPrice =
    products.length > 0
      ? formatPrice(Math.min(...products.map((p) => p.basePrice)))
      : "—";

  // Уникальные категории для быстрой навигации
  const categories = Array.from(
    new Set(products.map((p) => p.category)),
  ).slice(0, 6);

  return (
    <StoreShell>
      {/* === Hero === */}
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="knit-texture absolute inset-0 opacity-60" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="space-y-6">
            <Badge
              variant="secondary"
              className="gap-1.5 border-accent/30 bg-accent/10 text-accent-foreground"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ручная работа из натуральной шерсти
            </Badge>
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
              Вязаные вещи,
              <br />
              <span className="text-accent">собранные вами</span>
            </h1>
            <p className="max-w-md text-base text-muted-foreground md:text-lg">
              Выберите тип шерсти, узор вязки и фасон — а мы свяжем ваше
              уникальное изделие вручную. От {minPrice} за готовую работу.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link href="/builder">
                  <Scissors className="h-5 w-5" />
                  Собрать своё изделие
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#catalog">
                  Смотреть витрину
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Декоративная композиция из товаров */}
          <div className="relative hidden h-80 md:block">
            <div className="absolute right-6 top-0 h-56 w-56 rotate-3 overflow-hidden rounded-3xl border-4 border-card shadow-2xl">
              {products[0]?.image && (
                <img
                  src={products[0].image}
                  alt={products[0].name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="absolute bottom-0 left-0 h-48 w-48 -rotate-6 overflow-hidden rounded-3xl border-4 border-card shadow-2xl">
              {products[5]?.image && (
                <img
                  src={products[5].image}
                  alt={products[5].name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="absolute bottom-8 right-0 h-40 w-40 rotate-6 overflow-hidden rounded-2xl border-4 border-card shadow-2xl">
              {products[3]?.image && (
                <img
                  src={products[3].image}
                  alt={products[3].name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* === Преимущества === */}
      <section className="border-b border-border/60 bg-card/50">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
          {[
            {
              icon: Heart,
              title: "Ручная работа",
              text: "Каждое изделие вяжется вручную мастером с любовью к деталям.",
            },
            {
              icon: Leaf,
              title: "Натуральная шерсть",
              text: "Меринос, альпака, кашемир — только качественное натуральное сырьё.",
            },
            {
              icon: Scissors,
              title: "Свой дизайн",
              text: "Соберите изделие под себя: шерсть, узор и цвет на ваш выбор.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif font-semibold text-foreground">
                    {f.title}
                  </div>
                  <div className="text-sm text-muted-foreground">{f.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* === Каталог === */}
      <section id="catalog" className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-foreground md:text-3xl">
              Готовые работы
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {products.length} изделий · любое можно повторить в вашей
              комбинации шерсти и вязки
            </p>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Badge
                  key={cat}
                  variant="outline"
                  className="border-border bg-secondary/50 text-foreground"
                >
                  {cat}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            Товары скоро появятся
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* === CTA конструктор === */}
      <section className="border-t border-border/60 bg-primary text-primary-foreground">
        <div className="knit-texture absolute inset-0 opacity-10" aria-hidden />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-12 text-center">
          <h2 className="font-serif text-2xl font-bold md:text-3xl">
            Хотите что-то особенное?
          </h2>
          <p className="max-w-xl text-primary-foreground/80">
            Соберите изделие сами: выберите фасон, шерсть и узор вязки — цена
            рассчитается автоматически.
          </p>
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="mt-2 gap-2"
          >
            <Link href="/builder">
              <Scissors className="h-5 w-5" />
              Открыть конструктор
            </Link>
          </Button>
        </div>
      </section>
    </StoreShell>
  );
}
