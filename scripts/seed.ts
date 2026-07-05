// Seed-скрипт: начальные данные магазина вязаных изделий
// Запуск: bun run scripts/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Начинаю заполнение базы данных...");

  // === Типы шерсти ===
  const wools = [
    {
      name: "Меринос",
      pricePerGram: 2.5,
      colorsAvailable: ["натуральный", "пудровый", "графит", "терракота", "оливка"],
      description: "Тонкая мягкая овечья шерсть, не колется, отлично держит форму.",
    },
    {
      name: "Альпака",
      pricePerGram: 3.5,
      colorsAvailable: ["кремовый", "карамель", "шоколад", "чёрный"],
      description: "Лёгкая и очень тёплая шерсть альпаки, шелковистая на ощупь.",
    },
    {
      name: "Кашемир",
      pricePerGram: 6.0,
      colorsAvailable: ["айвори", "розовое дерево", "тёмно-серый", "винный"],
      description: "Премиальная подшёрстная шерсть, невероятно нежная и тёплая.",
    },
    {
      name: "Акрил",
      pricePerGram: 0.8,
      colorsAvailable: ["белый", "красный", "синий", "зелёный", "жёлтый", "розовый"],
      description: "Бюджетная синтетическая пряжа, яркие цвета, легко стирать.",
    },
    {
      name: "Смесовая (шерсть/акрил)",
      pricePerGram: 1.6,
      colorsAvailable: ["бежевый", "коричневый", "серый", "бордовый", "горчичный"],
      description: "Смесь овечьей шерсти и акрила — тепло, износостойко, доступно.",
    },
  ];

  for (const w of wools) {
    await prisma.woolType.upsert({
      where: { name: w.name },
      update: {
        pricePerGram: w.pricePerGram,
        colorsAvailable: JSON.stringify(w.colorsAvailable),
        description: w.description,
      },
      create: {
        name: w.name,
        pricePerGram: w.pricePerGram,
        colorsAvailable: JSON.stringify(w.colorsAvailable),
        description: w.description,
      },
    });
  }
  console.log(`✓ Добавлено типов шерсти: ${wools.length}`);

  // === Типы вязки ===
  const knittings = [
    {
      name: "Лицевая гладь",
      priceModifier: 1.0,
      description: "Базовая гладь: с одной стороны лицевые петли, с другой — изнаночные.",
    },
    {
      name: "Резинка",
      priceModifier: 1.2,
      description: "Чередование лицевых и изнаночных петель, эластичная вязка.",
    },
    {
      name: "Ажурная",
      priceModifier: 1.5,
      description: "Узоры с отверстиями, лёгкая воздушная фактура.",
    },
    {
      name: "Косы (аран)",
      priceModifier: 1.7,
      description: "Объёмные переплетения-косы, рельефная фактура.",
    },
    {
      name: "Жаккард",
      priceModifier: 1.9,
      description: "Многоцветные узоры из переработанных нитей, сложная работа.",
    },
  ];

  for (const k of knittings) {
    await prisma.knittingStyle.upsert({
      where: { name: k.name },
      update: { priceModifier: k.priceModifier, description: k.description },
      create: {
        name: k.name,
        priceModifier: k.priceModifier,
        description: k.description,
      },
    });
  }
  console.log(`✓ Добавлено типов вязки: ${knittings.length}`);

  // === Товары (фасоны) ===
  const products = [
    {
      name: 'Сумка-шоппер "Авоська"',
      basePrice: 500,
      weightGrams: 200,
      category: "Сумка-шоппер",
      description:
        "Вместительная повседневная сумка с длинными ручками. Идеальна для покупок и прогулок.",
      image: "/uploads/shopper.png",
    },
    {
      name: 'Рюкзак "Город"',
      basePrice: 800,
      weightGrams: 350,
      category: "Рюкзак",
      description:
        "Удобный городской рюкзак с вместительным отделом. Мягкие лямки, застёжка на шнурок.",
      image: "/uploads/backpack.png",
    },
    {
      name: 'Клатч "Вечер"',
      basePrice: 400,
      weightGrams: 120,
      category: "Клатч",
      description:
        "Изящный вечерний клатч под руку. Компактный, но вмещает телефон и документы.",
      image: "/uploads/clutch.png",
    },
    {
      name: 'Кошелёк "Монетка"',
      basePrice: 250,
      weightGrams: 60,
      category: "Кошелёк",
      description:
        "Миниатюрный кошелёк на молнии для монет и карт. Отличный подарок-сувенир.",
      image: "/uploads/coinpurse.png",
    },
    {
      name: 'Чехол для телефона "Тёплый"',
      basePrice: 200,
      weightGrams: 40,
      category: "Чехол для телефона",
      description:
        "Мягкий чехол защитит телефон от царапин и согреет в мороз. Универсальный размер.",
      image: "/uploads/phonecase.png",
    },
    {
      name: 'Шапка "Бини"',
      basePrice: 350,
      weightGrams: 90,
      category: "Шапка",
      description:
        "Классическая шапка-бини, плотно облегает голову. Тёплая и не продувается ветром.",
      image: "/uploads/beanie.png",
    },
    {
      name: 'Шарф "Длинный"',
      basePrice: 450,
      weightGrams: 180,
      category: "Шарф",
      description:
        "Длинный шарф, который можно обмотать в несколько оборотов. Тёплый и мягкий.",
      image: "/uploads/scarf.png",
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          basePrice: p.basePrice,
          weightGrams: p.weightGrams,
          category: p.category,
          description: p.description,
          image: p.image,
        },
      });
    } else {
      await prisma.product.create({ data: p });
    }
  }
  console.log(`✓ Добавлено товаров: ${products.length}`);

  // === Администратор ===
  const adminUsername = "admin";
  const adminPassword = "admin123"; // TODO: сменить в продакшене
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { username: adminUsername },
    update: { passwordHash },
    create: { username: adminUsername, passwordHash },
  });
  console.log(`✓ Создан администратор: ${adminUsername} / ${adminPassword}`);

  console.log("\n🎉 База данных заполнена!");
}

main()
  .catch((e) => {
    console.error("Ошибка при заполнении БД:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
