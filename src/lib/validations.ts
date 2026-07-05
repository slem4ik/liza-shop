import { z } from "zod";

// Допустимые статусы заказа
export const ORDER_STATUSES = ["NEW", "IN_PROGRESS", "READY", "SHIPPED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// Человекочитаемые названия статусов
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Новый",
  IN_PROGRESS: "В работе",
  READY: "Готов",
  SHIPPED: "Отправлен",
};

// Цвета-метки для статусов (Tailwind-классы)
export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  NEW: "bg-amber-100 text-amber-900 border-amber-300",
  IN_PROGRESS: "bg-sky-100 text-sky-900 border-sky-300",
  READY: "bg-emerald-100 text-emerald-900 border-emerald-300",
  SHIPPED: "bg-stone-200 text-stone-700 border-stone-400",
};

// Категории изделий (фасоны)
export const PRODUCT_CATEGORIES = [
  "Сумка-шоппер",
  "Рюкзак",
  "Клатч",
  "Кошелёк",
  "Чехол для телефона",
  "Шапка",
  "Шарф",
] as const;

// === Схемы валидации (Zod) ===

// Создание/обновление типа шерсти
export const woolSchema = z.object({
  name: z.string().min(2, "Название минимум 2 символа"),
  pricePerGram: z.number().positive("Цена должна быть положительной"),
  colorsAvailable: z.array(z.string().min(1)).min(1, "Укажите хотя бы один цвет"),
  description: z.string().optional(),
});
export type WoolInput = z.infer<typeof woolSchema>;

// Создание/обновление типа вязки
export const knittingSchema = z.object({
  name: z.string().min(2, "Название минимум 2 символа"),
  priceModifier: z.number().positive("Модификатор должен быть положительным"),
  description: z.string().optional(),
});
export type KnittingInput = z.infer<typeof knittingSchema>;

// Создание/обновление товара
export const productSchema = z.object({
  name: z.string().min(2, "Название минимум 2 символа"),
  basePrice: z.number().nonnegative("Цена не может быть отрицательной"),
  weightGrams: z.number().positive("Вес должен быть положительным"),
  category: z.string().min(1, "Выберите категорию"),
  description: z.string().optional(),
  image: z.string().optional(),
});
export type ProductInput = z.infer<typeof productSchema>;

// Оформление заказа (публичная форма)
export const orderSchema = z.object({
  customerName: z
    .string()
    .min(2, "Имя минимум 2 символа")
    .max(100, "Слишком длинное имя"),
  phone: z
    .string()
    .min(6, "Введите корректный телефон")
    .max(30, "Слишком длинный телефон")
    // Разрешаем цифры, пробелы, +, -, ()
    .regex(/^[0-9+\-()\s]+$/, "Телефон может содержать только цифры и +()-"),
  productId: z.string().min(1, "Выберите изделие"),
  woolId: z.string().min(1, "Выберите шерсть"),
  knittingId: z.string().min(1, "Выберите вязку"),
  color: z.string().optional(),
  notes: z.string().max(500, "Максимум 500 символов").optional(),
});
export type OrderInput = z.infer<typeof orderSchema>;

// Обновление статуса заказа
export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

// Вход администратора
export const loginSchema = z.object({
  username: z.string().min(1, "Введите логин"),
  password: z.string().min(1, "Введите пароль"),
});

// Утилита: безопасный парсинг с возвратом ошибки
export function parseOrFail<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): { ok: true; value: T } | { ok: false; errors: z.ZodError["issues"] } {
  const result = schema.safeParse(data);
  if (result.success) return { ok: true, value: result.data };
  return { ok: false, errors: result.error.issues };
}
