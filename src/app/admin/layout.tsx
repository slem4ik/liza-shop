"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  Palette,
  ShoppingBag,
  Scissors,
  LogOut,
  Loader2,
  Store,
} from "lucide-react";

// Названия пунктов меню
const navItems = [
  { href: "/admin", label: "Дашборд", icon: LayoutDashboard },
  { href: "/admin/products", label: "Товары", icon: Package },
  { href: "/admin/wool", label: "Шерсть", icon: Palette },
  { href: "/admin/knitting", label: "Вязка", icon: Scissors },
  { href: "/admin/orders", label: "Заказы", icon: ShoppingBag },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginPage = pathname === "/admin/login";

  // Защита: если не на странице входа и не авторизован — редирект на логин
  useEffect(() => {
    if (status === "loading") return;
    if (!isLoginPage && !session) {
      router.replace("/admin/login");
    }
  }, [status, session, isLoginPage, router]);

  // Страница входа рендерится без сайдбара
  if (isLoginPage) {
    return <div className="min-h-screen bg-background knit-texture">{children}</div>;
  }

  // Состояние загрузки сессии
  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  // Не авторизован (редирект сработает, но показываем заглушку)
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Сайдбар */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar md:flex">
        <div className="flex items-center gap-2.5 border-b border-border/60 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Scissors className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="font-serif text-sm font-bold text-foreground">
              Тёплая Пряжа
            </div>
            <div className="text-[11px] text-muted-foreground">
              Админ-панель
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-border/60 p-3">
          <div className="rounded-lg bg-sidebar-accent/50 px-3 py-2 text-xs">
            <div className="text-muted-foreground">Вы вошли как</div>
            <div className="font-semibold text-foreground">
              {session.user.username || session.user.name}
            </div>
          </div>
          <Button asChild variant="ghost" size="sm" className="w-full justify-start gap-2">
            <Link href="/">
              <Store className="h-4 w-4" />
              В магазин
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
          >
            <LogOut className="h-4 w-4" />
            Выйти
          </Button>
        </div>
      </aside>

      {/* Контент */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Мобильная шапка с меню */}
        <header className="sticky top-0 z-30 border-b border-border/60 bg-card/80 backdrop-blur md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5 text-primary" />
              <span className="font-serif font-bold">Админ</span>
            </div>
            <div className="flex gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
