"use client";

import { SessionProvider } from "next-auth/react";

// Обёртка провайдеров: NextAuth-сессия доступна на клиенте
export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
