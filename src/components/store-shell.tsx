"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ShoppingBag, Scissors, Phone } from "lucide-react";

// Шапка магазина: логотип + навигация
export function StoreHeader() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Витрина", icon: ShoppingBag },
    { href: "/builder", label: "Собрать своё", icon: Scissors },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <Scissors className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-serif text-lg font-bold tracking-tight text-foreground">
              Тёплая Пряжа
            </div>
            <div className="text-[11px] text-muted-foreground">
              вязаные изделия ручной работы
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors sm:px-4",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/70 hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

// Подвал магазина: контакты + копирайт (sticky к низу через mt-auto)
export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-border/60 bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          <div>
            <div className="mb-2 font-serif text-base font-bold text-foreground">
              Тёплая Пряжа
            </div>
            <p className="text-sm text-muted-foreground">
              Вязаные изделия из натуральной шерсти ручной работы. Каждая
              вещь создаётся вручную с любовью и теплом.
            </p>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold text-foreground">
              Навигация
            </div>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-accent">
                  Витрина
                </Link>
              </li>
              <li>
                <Link href="/builder" className="hover:text-accent">
                  Конструктор изделия
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-accent">
                  Админ-панель
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold text-foreground">
              Контакты
            </div>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent" />
                +7 (900) 000-00-00
              </li>
              <li>info@teplaya-pryazha.ru</li>
              <li>Москва, доставка по России</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 border-t border-border/50 pt-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Тёплая Пряжа. Все изделия выполнены
          вручную.
        </div>
      </div>
    </footer>
  );
}

// Обёртка страниц магазина: шапка + контент + подвал (sticky footer)
export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background knit-texture">
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}
