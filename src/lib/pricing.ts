// Логика расчёта итоговой цены изделия в конфигураторе
//
// Формула (по ТЗ):
//   Итоговая цена = базовая_цена_изделия
//                 + (вес_изделия_г * цена_грамма_шерсти) * модификатор_вязки
//
// Пример:
//   Сумка-шоппер (база 500 руб, вес 200г)
//   + меринос (2 руб/г)
//   + ажурная вязка (модификатор 1.5)
//   = 500 + (200 * 2) * 1.5 = 500 + 600 = 1100 руб

export interface PriceInputs {
  basePrice: number; // базовая цена изделия, руб
  weightGrams: number; // вес изделия, г
  woolPricePerGram: number; // цена за грамм шерсти, руб
  knittingModifier: number; // модификатор вязки (1.0 = без изменения)
}

export function calculatePrice(inputs: PriceInputs): number {
  const { basePrice, weightGrams, woolPricePerGram, knittingModifier } = inputs;
  const woolCost = weightGrams * woolPricePerGram;
  const total = basePrice + woolCost * knittingModifier;
  // Округляем до целых рублей
  return Math.round(total);
}

// Форматирование цены в рублях для отображения
export function formatPrice(rub: number): string {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(rub);
}
