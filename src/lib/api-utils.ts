import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

// Проверка авторизации администратора для защищённых API-роутов
// Возвращает сессию или 401-ответ
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { error: "Требуется авторизация" },
        { status: 401 },
      ),
    };
  }
  return { authorized: true as const, session };
}

// Утилита для парсинга JSON-поля colorsAvailable (защита от битых данных)
export function parseColors(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((c) => typeof c === "string");
    return [];
  } catch {
    return [];
  }
}

// Сериализация типа шерсти для API-ответа (распаковываем цвета)
export function serializeWool(w: {
  id: string;
  name: string;
  pricePerGram: number;
  colorsAvailable: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: w.id,
    name: w.name,
    pricePerGram: w.pricePerGram,
    colorsAvailable: parseColors(w.colorsAvailable),
    description: w.description,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  };
}
